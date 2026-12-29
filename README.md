# Router: a `**` route rejected by `canMatch` drops the URL's child outlets

Minimal reproduction: a `**` route whose `canMatch` guard returns `false` is listed before
the route that should match. Navigating to `/a/(b//aux:c)` ends at `/a`, and `b` and the
`aux` outlet are not activated. With the `**` route listed last, the same navigation keeps
the whole URL (case 2).

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: `router.url` is `/a/(b//aux:c)` in both cases.

Actual: case 1 gives `/a`.
