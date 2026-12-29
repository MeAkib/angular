import '@angular/compiler';

import { Component } from '@angular/core';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';

@Component({
  selector: 'nested',
  template: `@defer (when false) {
    inner
  }`,
})
class Nested {}

@Component({
  imports: [Nested],
  template: `@defer (when show) {
    <nested />
  }`,
})
class Host {
  show = false;
}

@Component({
  imports: [Nested],
  template: `@defer (when show) {
      <nested />
    } @placeholder {
      ...
    }`,
})
class HostWithPlaceholder {
  show = false;
}

/** Runs `fn` and describes what happened. */
async function attempt(fn: () => Promise<unknown>): Promise<string> {
  try {
    return `returned ${JSON.stringify(await fn())}`;
  } catch (e) {
    return `threw ${(e as Error).name}: ${(e as Error).message}`;
  }
}

async function run(): Promise<string[][]> {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });

  const fixture = TestBed.createComponent(Host);
  const fixtureWithPlaceholder = TestBed.createComponent(HostWithPlaceholder);
  await fixture.whenStable();
  await fixtureWithPlaceholder.whenStable();

  const [block] = await fixture.getDeferBlocks();
  const [withPlaceholder] = await fixtureWithPlaceholder.getDeferBlocks();
  const count = async (b: typeof block) => (await b.getDeferBlocks()).length;

  const rows = [
    [
      '1. no @placeholder, nothing rendered: (await block.getDeferBlocks()).length',
      await attempt(() => count(block)),
      'returned 0',
    ],
    [
      '2. with @placeholder, nothing rendered: (await block.getDeferBlocks()).length',
      await attempt(() => count(withPlaceholder)),
      'returned 0',
    ],
  ];

  await block.render(DeferBlockState.Complete);
  rows.push([
    '3. no @placeholder, after render(Complete): (await block.getDeferBlocks()).length',
    await attempt(() => count(block)),
    'returned 1',
  ]);
  return rows;
}

run().then((rows) => {
  const cell = (text: string) =>
    `<td style="padding: 4px 12px; border-bottom: 1px solid #ddd">${text}</td>`;
  document.querySelector('app-root')!.innerHTML = `
    <h1>DeferBlockFixture.getDeferBlocks() before anything is rendered</h1>
    <table>
      <tr><th>Step</th><th>Result</th><th>Expected</th></tr>
      ${rows.map((row) => `<tr>${row.map(cell).join('')}</tr>`).join('')}
    </table>`;
});
