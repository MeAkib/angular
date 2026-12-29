# `AsyncPipe` keeps throwing after it has received one invalid value

Minimal reproduction: after `AsyncPipe` receives a value that is neither a promise nor a
subscribable, the same pipe instance throws a `TypeError` for every other value, including
a valid observable and `null`. A new pipe instance works (case 5).

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: the first call throws `NG02100`; later calls with valid values work.

Actual: case 2 returns `null` without an error, and cases 3 and 4 throw
`TypeError: Cannot read properties of null (reading 'dispose')`.
