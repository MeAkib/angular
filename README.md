# `@defer` with an empty `when` expression

Minimal reproduction: `@defer (when ) { … }` is not reported as a template error.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

The app is built ahead of time. Each row compiles a template at runtime with the JIT
compiler from `@angular/compiler`.

Expected: an error that names the empty `when` trigger, as cases 2 and 3 do for `@if` and
`track`.

Actual: case 1 throws
`AssertionError: Unsupported reification of ir.Expression kind: EmptyExpr`.

In an AOT build the same template fails with
`TS2873: This kind of expression is always falsy.` The component for that is commented out
in `src/app/app.ts`, because it breaks the build.
