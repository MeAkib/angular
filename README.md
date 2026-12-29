# linkedSignal: `set()` after a failed computation

Minimal reproduction: after a `linkedSignal` computation throws, `set()` passes the
internal `ERRORED` marker to a custom `equal` function as the previous value.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: `set()` stores the new value, as it does with the default equality (case 2).

Actual:

1. An `equal` that calls a method on the previous value makes `set()` throw a `TypeError`.
3. An `equal` that returns `true` for the marker drops the `set()`, and the next read
   throws `null`.
