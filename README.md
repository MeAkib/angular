# Nested `@defer` blocks with the same hydrate trigger

Minimal reproduction: with incremental hydration, a `@defer` block nested directly in
another one never hydrates when both use the same hydrate trigger.

Run `npm install` and `npm start`, then open the page and click both buttons a few times.
The reproduction is in `src/app/app.ts`.

Expected: both buttons count the clicks.

Actual: button 1 stays at "clicked 0 times", with no error. Its inner block is never
hydrated. In the server HTML the button carries the id of the outer block (`ngb="d0"`)
instead of the id of its own block; the table on the page shows the attribute.

Button 2 is the same template with `hydrate on hover` on the inner block, and it works.
