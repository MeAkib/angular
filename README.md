# `(focus)` is not replayed on a root element of a `hydrate on hover` block

Minimal reproduction: with incremental hydration, a `(focus)` listener on a root element
of a `@defer (hydrate on hover)` block is not registered for event replay.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

The table shows the `jsaction` attribute the server wrote on each input.

Expected: both inputs list `focus:;`.

Actual: input 1, a root element of its block, has
`mouseenter:;mouseover:;focusin:;` and no `focus:;`. Input 2, nested in a `<div>`, has
`focus:;`.

To see the effect, reload, click the page heading and press Tab twice: only input 2 logs
its focus.

The hover trigger adds `focusin` first, and the check that avoids duplicates is a
substring test: "focusin:;" contains "focus".
