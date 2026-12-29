# `HttpErrorResponse.message` ends with "0 undefined" for network errors

Minimal reproduction: when a request fails at the network level with the fetch backend,
`HttpErrorResponse.message` ends with `0 undefined`, while `statusText` on the same
object is `Unknown Error`.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Case 1 builds the error the way the fetch backend does. Case 2 makes a real request to a
host that does not resolve.

Expected: the message ends with `0 Unknown Error`.

Actual: the message ends with `0 undefined`.
