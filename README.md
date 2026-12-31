# `@loading (minimum …)` is skipped after a late `@placeholder` timer

Minimal reproduction: the `minimum` time of a `@loading` block is ignored when the block
is triggered after the `@placeholder` minimum has passed but before its timer callback
has run, for example right after a long task.

Run `npm install` and `npm start`, then open the page and wait about three seconds. The
reproduction is in `src/app/app.ts`.

The block is `@placeholder (minimum 100ms)` and `@loading (minimum 1s)`. The page triggers
it twice and measures how long the loading block stays.

Expected: about 1000 ms in both cases.

Actual: in case 2, where a 150 ms long task ends just before the trigger, the main
content replaces the loading block after a few milliseconds.
