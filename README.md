# Decorators imported under an alias

Minimal reproduction: a class decorated with `Injectable as NgInjectable` is compiled
without a factory, so injecting it throws. The build reports nothing.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: both classes are injected.

Actual: case 2 throws `TypeError: record.factory is not a function`.

The second symptom is a build error, so it is commented out in `src/app/app.ts`: with
`Component as NgComponent`, `input()` is rejected with NG8110.

This only happens in AOT builds, which `npm start` uses.
