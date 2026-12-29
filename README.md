# `HTTP_TRANSFER_CACHE_ORIGIN_MAP` on the client no longer throws for `HttpClient` requests

Minimal reproduction: the docs say that Angular throws when `HTTP_TRANSFER_CACHE_ORIGIN_MAP`
is provided on the client. This client-only app provides it in `src/app/app.config.ts` and
makes an `HttpClient` request while the transfer cache is active.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: the request fails with `NG02803`.

Actual: no `NG02803` error.

The console shows `NG0505` because the app has no server-rendered content; that warning is
unrelated.
