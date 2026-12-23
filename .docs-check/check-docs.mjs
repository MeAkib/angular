#!/usr/bin/env node
/**
 * Local docs <-> code consistency checks for angular/angular. Not for commit.
 *
 * Reads files from a git ref (default: main), so the result does not depend on the
 * checked-out branch or uncommitted edits.
 *
 * Usage:
 *   node .docs-check/check-docs.mjs [--ref main] [--out .docs-check/report.md]
 *
 * Checks:
 *   A  errors overview  <-> errors/NG*.md pages
 *   B  error codes in enums <-> error pages (broken "Find more at" links, stale pages, unlinked pages)
 *   C  extended diagnostics overview <-> compiler checks (active / deprecated)
 *   D  imports from @angular/* in docs code blocks <-> public API goldens
 *   E  api/<entry>/<Symbol> links <-> public API goldens
 *   F  (review) inline `name()` / `@Decorator` and "import `x` from `@angular/...`" prose <-> goldens
 */

import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const argValue = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};
const REF = argValue('--ref', 'main');
const OUT = argValue('--out', join(here, 'report.md'));
const allowlist = existsSync(join(here, 'allowlist.json'))
  ? JSON.parse(readFileSync(join(here, 'allowlist.json'), 'utf8'))
  : {inlineNames: [], ignore: []};
const ignoreRules = allowlist.ignore ?? [];

// ---------------------------------------------------------------------------
// git helpers

const git = (...a) => execFileSync('git', a, {encoding: 'utf8', maxBuffer: 1 << 28});
const SHA = git('rev-parse', '--short', REF).trim();

function listFiles(...pathspecs) {
  return git('ls-tree', '-r', '--name-only', REF, '--', ...pathspecs)
    .split('\n')
    .filter(Boolean);
}

/** Reads many files at once through `git cat-file --batch`. Returns Map<path, text>. */
function readFiles(paths) {
  const out = new Map();
  if (paths.length === 0) return out;
  const input = paths.map((p) => `${REF}:${p}`).join('\n') + '\n';
  const buf = execFileSync('git', ['cat-file', '--batch'], {input, maxBuffer: 1 << 30});
  let pos = 0;
  for (const p of paths) {
    const nl = buf.indexOf(10, pos);
    const header = buf.subarray(pos, nl).toString('utf8');
    pos = nl + 1;
    if (header.endsWith('missing')) continue;
    const size = Number(header.split(' ')[2]);
    out.set(p, buf.subarray(pos, pos + size).toString('utf8').replace(/\r\n/g, '\n'));
    pos += size + 1;
  }
  return out;
}

// ---------------------------------------------------------------------------
// findings

/** @type {{check:string, severity:'error'|'check'|'info', file:string, line?:number, message:string}[]} */
const findings = [];
function report(check, severity, file, line, message) {
  const key = `${check}|${file}|${message}`;
  if (ignoreRules.some((r) => key.includes(r))) return;
  findings.push({check, severity, file, line, message});
}
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

// ---------------------------------------------------------------------------
// public API goldens

const goldenFiles = listFiles('goldens/public-api').filter((f) => f.endsWith('/index.api.md'));
const goldenText = readFiles(goldenFiles);
/** entry (e.g. "core", "common/http") -> {exports: Map<name, {deprecated}>, members: Set} */
const goldens = new Map();
const allExports = new Set();
const allMembers = new Set();
for (const [file, text] of goldenText) {
  const entry = file.slice('goldens/public-api/'.length, -'/index.api.md'.length);
  const exports = new Map();
  const lines = text.split('\n');
  lines.forEach((l, i) => {
    const m = l.match(
      /^export (?:declare )?(?:abstract )?(?:const enum|class|interface|type|const|function|enum|let|var|namespace) ([\w$\u0275]+)/,
    );
    if (m) {
      // Overloads: a name is deprecated only if every declaration is; partly if some are.
      const deprecated = /@deprecated/.test(lines[i - 1] ?? '');
      const prev = exports.get(m[1]);
      const decls = (prev?.decls ?? 0) + 1;
      const deprecatedDecls = (prev?.deprecatedDecls ?? 0) + (deprecated ? 1 : 0);
      exports.set(m[1], {
        decls,
        deprecatedDecls,
        deprecated: deprecatedDecls === decls,
        partlyDeprecated: deprecatedDecls > 0 && deprecatedDecls < decls,
      });
      allExports.add(m[1]);
    }
    const list = l.match(/^export \{([^}]+)\}/);
    if (list) {
      for (const part of list[1].split(',')) {
        const name = part.trim().split(/\s+as\s+/).pop();
        if (name) {
          exports.set(name, {deprecated: false});
          allExports.add(name);
        }
      }
    }
    const mem = l.match(
      /^\s{4}(?:(?:readonly|static|abstract|protected|get|set|async|override)\s+)*([A-Za-z_$][\w$]*)\??\s*[(<:=]/,
    );
    if (mem) allMembers.add(mem[1]);
  });
  goldens.set(entry, {exports});
}

// ---------------------------------------------------------------------------
// docs content

const docFiles = listFiles('adev/src/content').filter(
  (f) => f.endsWith('.md') && !f.startsWith('adev/src/content/examples/'),
);
const docs = readFiles(docFiles);

/** Splits markdown into fenced code blocks and prose lines (with 1-based line numbers). */
function parseMarkdown(text) {
  const blocks = [];
  const prose = [];
  const lines = text.split('\n');
  let fence = null;
  lines.forEach((l, i) => {
    const f = l.match(/^\s*(```+|~~~+)\s*([\w-]*)/);
    if (fence) {
      if (f && l.trim().startsWith(fence.marker)) {
        blocks.push(fence);
        fence = null;
      } else {
        fence.lines.push({text: l, line: i + 1});
      }
    } else if (f) {
      fence = {marker: f[1], lang: f[2].toLowerCase(), startLine: i + 1, lines: []};
    } else {
      prose.push({text: l, line: i + 1});
    }
  });
  return {blocks, prose};
}

// ---------------------------------------------------------------------------
// A + B: errors overview, error enums, error pages

const ERR_DIR = 'adev/src/content/reference/errors/';
const errOverviewFile = `${ERR_DIR}overview.md`;
const errOverview = docs.get(errOverviewFile) ?? '';
const errPages = new Set(
  docFiles.filter((f) => f.startsWith(ERR_DIR) && /\/NG\d+\.md$/.test(f)).map((f) => f.slice(ERR_DIR.length, -3)),
);
const errLinked = new Map();
for (const m of errOverview.matchAll(/\(errors\/(NG\d+)\)/g)) errLinked.set(m[1], lineOf(errOverview, m.index));

for (const code of [...errPages].sort()) {
  if (!errLinked.has(code)) report('A', 'error', errOverviewFile, undefined, `${code} has a page (${ERR_DIR}${code}.md) but is not listed in the errors overview`);
}
for (const [code, line] of errLinked) {
  if (!errPages.has(code)) report('A', 'error', errOverviewFile, line, `Overview links to ${code}, but ${ERR_DIR}${code}.md does not exist`);
}

const runtimeEnumFiles = git('grep', '-l', '-E', 'export (const )?enum RuntimeErrorCode', REF, '--', 'packages')
  .split('\n')
  .filter(Boolean)
  .map((l) => l.slice(REF.length + 1))
  .filter((f) => !f.includes('/test/'));
const compilerCodesFile = 'packages/compiler-cli/src/ngtsc/diagnostics/src/error_code.ts';
const enumText = readFiles([...runtimeEnumFiles, compilerCodesFile]);

/** code string (e.g. NG05102) -> {linked, file, line, name} */
const knownCodes = new Map();
for (const [file, text] of enumText) {
  const isCompiler = file === compilerCodesFile;
  for (const m of text.matchAll(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(-?\d+)\s*,/gm)) {
    const n = Number(m[2]);
    const code = isCompiler ? `NG${Math.abs(n)}` : `NG0${Math.abs(n)}`;
    const prev = knownCodes.get(code);
    const entry = {linked: n < 0 || prev?.linked === true, file, line: lineOf(text, m.index), name: m[1]};
    knownCodes.set(code, entry);
  }
}
const EXT_DIR = 'adev/src/content/reference/extended-diagnostics/';
const extPages = new Set(
  docFiles.filter((f) => f.startsWith(EXT_DIR) && /\/NG\d+\.md$/.test(f)).map((f) => f.slice(EXT_DIR.length, -3)),
);
for (const [code, info] of [...knownCodes].sort()) {
  if (info.linked && !errPages.has(code)) {
    report('B', 'error', info.file, info.line, `${info.name} (${code}) is negative, so its message links to angular.dev/errors/${code}, but that page does not exist`);
  }
  if (!info.linked && errPages.has(code)) {
    report('B', 'info', info.file, info.line, `${code} has a page, but ${info.name} is positive, so the error message never links to it`);
  }
}
for (const code of [...errPages].sort()) {
  if (!knownCodes.has(code)) report('B', 'check', `${ERR_DIR}${code}.md`, 1, `No error code ${code} found in any RuntimeErrorCode enum or the compiler ErrorCode enum (stale page?)`);
}

// ---------------------------------------------------------------------------
// C: extended diagnostics

const extBase = 'packages/compiler-cli/src/ngtsc/typecheck/extended/';
const extNamesFile = 'packages/compiler-cli/src/ngtsc/diagnostics/src/extended_template_diagnostic_name.ts';
const extCheckFiles = listFiles(`${extBase}checks`).filter((f) => /checks\/[^/]+\/index\.ts$/.test(f));
const extText = readFiles([extNamesFile, `${extBase}index.ts`, ...extCheckFiles]);
const extNameByKey = new Map(
  [...(extText.get(extNamesFile) ?? '').matchAll(/^\s*([A-Z_]+)\s*=\s*'(\w+)'/gm)].map((m) => [m[1], m[2]]),
);
const errorCodeByKey = new Map(
  [...(enumText.get(compilerCodesFile) ?? '').matchAll(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(-?\d+)\s*,/gm)].map((m) => [m[1], Math.abs(Number(m[2]))]),
);
/** name -> {code, source} */
const activeChecks = new Map();
for (const f of extCheckFiles) {
  const t = extText.get(f) ?? '';
  const code = t.match(/code:\s*ErrorCode\.([A-Z0-9_]+)/)?.[1];
  const name = t.match(/name:\s*ExtendedTemplateDiagnosticName\.([A-Z0-9_]+)/)?.[1];
  if (code && name) activeChecks.set(extNameByKey.get(name), {code: `NG${errorCodeByKey.get(code)}`, source: f});
}
const extIndex = extText.get(`${extBase}index.ts`) ?? '';
const blockKeys = (title) => {
  const block = extIndex.match(new RegExp(`${title}[^=]*=[^\\[]*\\[([\\s\\S]*?)\\]`))?.[1] ?? '';
  return [...block.matchAll(/ExtendedTemplateDiagnosticName\.([A-Z0-9_]+)/g)].map((m) => m[1]);
};
const deprecatedChecks = new Set(blockKeys('DEPRECATED_DIAGNOSTICS').map((k) => extNameByKey.get(k)));
for (const k of blockKeys('SUPPORTED_DIAGNOSTIC_NAMES')) {
  const name = extNameByKey.get(k);
  if (!activeChecks.has(name) && !deprecatedChecks.has(name)) {
    activeChecks.set(name, {code: `NG${errorCodeByKey.get(k)}`, source: `${extBase}index.ts`});
  }
}

const extOverviewFile = `${EXT_DIR}overview.md`;
const extOverview = docs.get(extOverviewFile) ?? '';
const listedActive = new Map();
const listedRemoved = new Map();
{
  let removedSection = false;
  extOverview.split('\n').forEach((l, i) => {
    if (/^#+ .*removed/i.test(l)) removedSection = true;
    else if (/^#+ /.test(l)) removedSection = false;
    const m = l.match(/^\|\s*`(NG\d+)`\s*\|\s*\[`(\w+)`\]\(extended-diagnostics\/(NG\d+)\)/);
    if (m) (removedSection ? listedRemoved : listedActive).set(m[2], {code: m[1], page: m[3], line: i + 1});
  });
}
for (const [name, info] of activeChecks) {
  if (!listedActive.has(name)) {
    const where = extPages.has(info.code) ? `${EXT_DIR}${info.code}.md exists` : errPages.has(info.code) ? `documented as errors/${info.code}` : 'no page found';
    report('C', listedRemoved.has(name) ? 'error' : 'check', extOverviewFile, undefined, `Active check \`${name}\` (${info.code}, ${info.source}) is not in the supported list (${where})`);
  }
}
for (const [name, row] of listedActive) {
  if (deprecatedChecks.has(name)) report('C', 'error', extOverviewFile, row.line, `\`${name}\` is listed as supported, but the compiler only keeps it in DEPRECATED_DIAGNOSTICS (no longer emitted)`);
  else if (!activeChecks.has(name)) report('C', 'error', extOverviewFile, row.line, `\`${name}\` is listed, but no compiler check with that name exists`);
  else if (activeChecks.get(name).code !== row.code) report('C', 'error', extOverviewFile, row.line, `\`${name}\` is listed as ${row.code}, but the compiler uses ${activeChecks.get(name).code}`);
}
for (const [, row] of [...listedActive, ...listedRemoved]) {
  if (!extPages.has(row.page)) report('C', 'error', extOverviewFile, row.line, `Links to extended-diagnostics/${row.page}, which does not exist`);
}
const listedPages = new Set([...listedActive.values(), ...listedRemoved.values()].map((r) => r.page));
for (const code of [...extPages].sort()) {
  if (!listedPages.has(code)) report('C', 'error', `${EXT_DIR}${code}.md`, 1, `Page is not listed in the extended diagnostics overview`);
}
for (const name of deprecatedChecks) {
  const row = listedRemoved.get(name) ?? listedActive.get(name);
  const page = row && docs.get(`${EXT_DIR}${row.page}.md`);
  if (page && !/removed|no longer|deprecated/i.test(page.split('\n').slice(0, 8).join('\n'))) {
    report('C', 'error', `${EXT_DIR}${row.page}.md`, 1, `\`${name}\` is deprecated in the compiler, but its page does not say so near the top`);
  }
}

// ---------------------------------------------------------------------------
// D, E, F: per-document checks

const TS_LANGS = new Set(['ts', 'typescript', 'angular-ts', 'js', 'javascript', 'mts']);
const allowNames = new Set(allowlist.inlineNames ?? []);
const skippedSpecifiers = new Map();
/** "specifier|name" -> ["file:line", ...] for names where only some overloads are deprecated */
const partlyDeprecatedUses = new Map();

// Example files included with <docs-code path="..."> (read once, used by check F).
const docsCodePaths = new Map();
for (const [file, text] of docs) {
  const paths = [...text.matchAll(/<docs-code[^>]*?\bpath="([^"#]+)/g)].map((m) => m[1].replace(/^\//, ''));
  if (paths.length) docsCodePaths.set(file, paths);
}
const exampleText = readFiles([...new Set([...docsCodePaths.values()].flat())]);

function entryFor(specifier) {
  const entry = specifier.replace(/^@angular\//, '');
  return goldens.has(entry) ? entry : null;
}

for (const [file, text] of docs) {
  const {blocks, prose} = parseMarkdown(text);

  // D: imports in code blocks
  const knownInFile = new Set();
  for (const b of blocks) {
    const code = b.lines.map((l) => l.text).join('\n');
    for (const m of code.matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)) knownInFile.add(m[1]);
    for (const m of code.matchAll(/\b(?:function|class|const|let|var|interface|type|enum)\s+([A-Za-z_$][\w$]*)/g)) knownInFile.add(m[1]);
    for (const m of code.matchAll(/^\s*(?:(?:readonly|public|private|protected|static)\s+)*([A-Za-z_$][\w$]*)\s*[=:]/gm)) knownInFile.add(m[1]);
    if (!TS_LANGS.has(b.lang)) continue;
    for (const m of code.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*['"](@angular\/[^'"]+)['"]/g)) {
      const entry = entryFor(m[2]);
      if (!entry) {
        skippedSpecifiers.set(m[2], (skippedSpecifiers.get(m[2]) ?? 0) + 1);
        continue;
      }
      const line = b.startLine + lineOf(code, m.index);
      for (const raw of m[1].split(',')) {
        const name = raw.replace(/\btype\s+/, '').trim().split(/\s+as\s+/)[0];
        if (!name) continue;
        const exp = goldens.get(entry).exports.get(name);
        if (!exp) report('D', 'error', file, line, `Code example imports \`${name}\` from '${m[2]}', which does not export it`);
        else if (exp.deprecated) report('D', 'info', file, line, `Code example imports deprecated \`${name}\` from '${m[2]}'`);
        else if (exp.partlyDeprecated) partlyDeprecatedUses.set(`${m[2]}|${name}`, [...(partlyDeprecatedUses.get(`${m[2]}|${name}`) ?? []), `${file}:${line}`]);
      }
    }
  }

  // E: api links
  for (const m of text.matchAll(/\]\(\/?api\/([\w/-]+?)\/([\w$\u0275]+)(?:#[^)]*)?\)/g)) {
    const entry = goldens.has(m[1]) ? m[1] : null;
    if (!entry) continue;
    const exp = goldens.get(entry).exports.get(m[2]);
    if (!exp) report('E', 'error', file, lineOf(text, m.index), `Link to api/${m[1]}/${m[2]}, but '@angular/${m[1]}' does not export \`${m[2]}\``);
  }

  // Names defined in example files included with <docs-code path="...">.
  for (const p of docsCodePaths.get(file) ?? []) {
    const code = exampleText.get(p);
    if (!code) continue;
    for (const m of code.matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)) knownInFile.add(m[1]);
    for (const m of code.matchAll(/\b(?:function|class|const|let|var|interface|type|enum)\s+([A-Za-z_$][\w$]*)/g)) knownInFile.add(m[1]);
  }

  // F: inline names in prose (review only)
  const identSpans = (s) => [...s.matchAll(/`([A-Za-z_$][\w$]*)`/g)].map((m) => m[1]);
  let prevLine = '';
  for (const {text: l, line} of prose) {
    // "Import `a` from `@angular/x` and `b` from `@angular/y`": each name belongs to the next specifier.
    const fromMatches = [...l.matchAll(/from\s+`(@angular\/[\w/-]+)`/gi)];
    const importAt = l.search(/\bimport/i);
    if (importAt !== -1 && fromMatches.length) {
      let start = importAt;
      for (const fm of fromMatches) {
        const segment = l.slice(start, fm.index);
        start = fm.index + fm[0].length;
        const entry = entryFor(fm[1]);
        if (!entry || fm.index < importAt) continue;
        let names = identSpans(segment);
        // "Import each of them from `@angular/core`": the names are on the previous line.
        if (names.length === 0 && /\b(each of them|them|these|those)\b/i.test(segment)) names = identSpans(prevLine);
        for (const name of names) {
          const exports = goldens.get(entry).exports;
          if (exports.has(name) || [...exports.keys()].some((k) => k.startsWith(name))) continue;
          report('F', 'check', file, line, `Prose says to import \`${name}\` from \`${fm[1]}\`, which does not export it`);
        }
      }
    }
    prevLine = l;
    for (const m of l.matchAll(/`([^`\n]+)`/g)) {
      const span = m[1].trim();
      const call = span.match(/^([A-Za-z_$][\w$]*)\(\)$/) ?? span.match(/^@([A-Z][\w$]*)(?:\(\))?$/);
      if (!call) continue;
      const name = call[1];
      const known = (n) => allExports.has(n) || allMembers.has(n) || allowNames.has(n) || knownInFile.has(n);
      if (known(name) || (name.endsWith('s') && known(name.slice(0, -1)))) continue;
      report('F', 'check', file, line, `\`${span}\` is not a public API export or member, and is not defined in this page's code blocks or included examples`);
    }
  }
}

// ---------------------------------------------------------------------------
// report

const CHECKS = {
  A: 'Errors overview <-> error pages',
  B: 'Error codes <-> error pages',
  C: 'Extended diagnostics overview <-> compiler',
  D: 'Imports in docs code blocks <-> public API',
  E: 'api/ links <-> public API',
  F: 'Inline API names in prose (review only)',
};
const order = {error: 0, check: 1, info: 2};
findings.sort((a, b) => a.check.localeCompare(b.check) || order[a.severity] - order[b.severity] || a.file.localeCompare(b.file) || (a.line ?? 0) - (b.line ?? 0));
const loc = (f) => {
  const label = f.line ? `${f.file}:${f.line}` : f.file;
  return `[${label}](../${f.file}${f.line ? `#L${f.line}` : ''})`;
};

const out = [];
out.push('# Docs check report', '');
out.push(`Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC from \`${REF}\` at \`${SHA}\` by \`.docs-check/check-docs.mjs\`.`, '');
out.push('Severity: **error** = mechanically wrong; **check** = likely wrong, needs a human look; **info** = worth knowing, may be intended.', '');
out.push('Every finding still needs verifying against the code before a PR. See `.notes.md` for verified candidates.', '');
out.push('| Check | What it compares | error | check | info |', '| --- | --- | --- | --- | --- |');
for (const [id, title] of Object.entries(CHECKS)) {
  const c = (s) => findings.filter((f) => f.check === id && f.severity === s).length;
  out.push(`| ${id} | ${title} | ${c('error')} | ${c('check')} | ${c('info')} |`);
}
out.push('');
for (const [id, title] of Object.entries(CHECKS)) {
  const list = findings.filter((f) => f.check === id);
  out.push(`## ${id}. ${title}`, '');
  if (list.length === 0) {
    out.push('No findings.', '');
    continue;
  }
  for (const f of list) out.push(`- **${f.severity}** ${loc(f)}: ${f.message}`);
  out.push('');
}
if (partlyDeprecatedUses.size) {
  out.push('## Partly deprecated imports (info)', '');
  out.push('These names have some deprecated overloads. Check which signature the examples call:', '');
  for (const [key, uses] of [...partlyDeprecatedUses].sort()) {
    const [spec, name] = key.split('|');
    out.push(`- \`${name}\` from \`${spec}\`: ${uses.length} example(s), e.g. ${uses.slice(0, 3).map((u) => `\`${u}\``).join(', ')}`);
  }
  out.push('');
}
if (skippedSpecifiers.size) {
  out.push('## Not checked', '', 'Imports from these specifiers have no public API golden in this repo (other repos or private entry points):', '');
  for (const [s, n] of [...skippedSpecifiers].sort((a, b) => b[1] - a[1])) out.push(`- \`${s}\` (${n})`);
  out.push('');
}
writeFileSync(OUT, out.join('\n'));

const total = (s) => findings.filter((f) => f.severity === s).length;
console.log(`docs-check @ ${REF} (${SHA}): ${docs.size} docs, ${goldens.size} API entry points`);
console.log(`findings: ${total('error')} error, ${total('check')} check, ${total('info')} info -> ${OUT}`);
