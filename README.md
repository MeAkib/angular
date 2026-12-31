# `@defer` placeholder missing from the server-rendered HTML

Minimal reproduction: on the server, a `@defer (on immediate)` block that also has a
`@loading` block renders nothing instead of its `@placeholder`. A `@defer (when …)` block
whose condition is already true does the same.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

The app is server-rendered by `ng serve`. The page fetches its own URL and shows, for each
block, what the server sent. You can also look at the page source.

Expected: every block is server-rendered with its placeholder, `<i>PLACEHOLDER</i>`. The
defer guide says that on the server "defer blocks always render their `@placeholder`".

Actual: blocks 2 and 3 are empty in the server HTML.
