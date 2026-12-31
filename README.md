# An error in one `@defer (on idle)` block stops all later idle blocks

Minimal reproduction: when the component of an `on idle` block throws in its first change
detection, every other `on idle` block stays on its placeholder, including blocks
created later. Follow-up to angular/angular#70728.

Run `npm install` and `npm start`, then open the page and wait two seconds. The
reproduction is in `src/app/app.ts`.

Block A loads a component whose template throws. Blocks B and C are on the page from the
start; block D is added one second later.

Expected: the error of block A is reported, and blocks B, C and D show their content.

Actual: B, C and D stay on their placeholders for good.

With `on timer(1ms)` instead of `on idle` on block A, the same error is reported and B, C
and D load.
