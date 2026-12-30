# JIT: arrow function body that starts with an object literal

Minimal reproduction: the JIT compiler emits `k => ({a: "Alpha", b: "Beta"})[k]` without
the parentheses, and the generated code does not parse.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

The app is built ahead of time. Each row compiles a template at runtime with the JIT
compiler from `@angular/compiler`.

Expected: both templates compile.

Actual: case 1 throws `SyntaxError: Unexpected token ':'`.

An AOT build of the same template is fine.
