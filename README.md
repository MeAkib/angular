# Server rendering never finishes after NG05703 during navigation

Minimal reproduction: when the server-side location rejects the URL of a router
navigation with NG05703, the render neither completes nor fails, so the request hangs.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.config.server.ts`: the server config sets `APP_BASE_HREF` to an origin other
than the one the page is requested from, which the NG05703 page lists as a common cause
of the error.

Expected: the request fails with NG05703, or the page is rendered.

Actual: the browser waits for the response and never gets one. The terminal shows
`NG05703: URL https://www.example.com/ changed origin unexpectedly`, and nothing after
it.

Remove the `APP_BASE_HREF` provider and the page renders.
