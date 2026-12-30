# Keyframes name followed by `!important` is not renamed

Minimal reproduction: with emulated view encapsulation, `@keyframes spin` is renamed to
`_ngcontent-…_spin`, but a reference to it is left as `spin` when `!important` follows the
name. The animation then points at a name that does not exist.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

The table calls `encapsulateStyle()` from `@angular/compiler`, which rewrites a style the
way the compiler does for a component. Each row shows the rule that follows
`@keyframes spin { … }`. The two squares under the table use the same styles in a real
component.

Expected: the name is renamed in all three rules, and both squares rotate.

Actual: cases 1 and 2 keep `spin`, and the second square does not rotate.
