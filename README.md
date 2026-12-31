# HTTP transfer cache misses for relative URLs when the server providers come first

Minimal reproduction: a request with a relative URL is not served from the transfer cache
on the client when `provideServerRendering()` is listed before `provideClientHydration()`
and `provideHttpClient()`.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.config.server.ts`, which merges the configs as
`mergeApplicationConfig(serverConfig, appConfig)`.

The app requests `/data.json` with `HttpClient`.

Expected: the server stores the response under the URL `/data.json`, and the browser
does not request the file again.

Actual: the response is stored under the absolute URL, the client looks it up under
`/data.json`, misses, and requests the file again. There is no warning.

With `mergeApplicationConfig(appConfig, serverConfig)`, the order the CLI generates, the
response comes from the cache.

`ng serve` sends `Cache-Control: no-cache` with the file, and such responses are not
cached by default. `src/app/app.config.ts` therefore turns on
`includeNonCacheableRequests`; it has nothing to do with the bug.
