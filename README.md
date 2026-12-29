# `MockPlatformLocation.forward()` throws when there is no forward entry

Minimal reproduction: `forward()` moves past the last history entry, so the call throws and
the location is unusable afterwards. `historyGo(1)` in the same position does nothing
(case 3).

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: `forward()` does nothing when there is no forward entry, like `history.forward()`.

Actual: cases 1 and 2 throw
`TypeError: Cannot read properties of undefined (reading 'state')`.
