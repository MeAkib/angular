# Signal forms: a static `error` option throws in dev mode for the second field

Minimal reproduction: a built-in rule with a plain object as its `error` option, bound inside
`applyEach`. The second item throws when its errors are read. The same rule with a function as
the `error` option works (steps 4 and 5).

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`. It uses Angular 22.4.0-next.2 and needs dev mode (`npm start`); a production
build does not throw.

Expected: every item reports the `name-required` error.

Actual: steps 2 and 3 throw `Error: Attempting to assign different field trees to the same error
object. This can happen if the same object is returned by different validation functions.`
