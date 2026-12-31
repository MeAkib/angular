# `hydrate on idle(<timeout>)` loses its timeout in a nested block

Minimal reproduction: with incremental hydration, a `@defer (hydrate on idle(700))` block
that is nested in another dehydrated block is first scheduled without its timeout, so on
a busy page it hydrates much later than 700 ms.

Run `npm install` and `npm start`, then open the page and wait three seconds. The
reproduction is in `src/app/app.ts`.

`src/index.html` replaces `requestIdleCallback` with a version that behaves like a busy
page and records its calls: a call without a timeout runs after 2 seconds, a call with a
timeout runs when the timeout is over.

The page has a top-level block with `hydrate on idle(500)` and a nested block with
`hydrate on idle(700)`. Each block's component records when it was hydrated.

Expected: the top-level block hydrates after about 500 ms and the nested block after
about 700 ms.

Actual: the nested block hydrates after about 2000 ms. Its trigger is registered with no
options; `{"timeout":700}` is only requested once that first callback has run.
