# `$locationShim.port()` returns `null` for a URL on a default port

Minimal reproduction: `$locationShim.port()` returns `null` when the URL has no explicit
port. Its docs say `http://example.com/#/some/path?foo=bar&baz=xoxo` gives `80`.

The app uses `MockPlatformLocation` with that URL, so the result does not depend on where
it is served from. `$locationShim` is created directly, without AngularJS.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: `$location.port()` returns `80`.

Actual: it returns `null`.
