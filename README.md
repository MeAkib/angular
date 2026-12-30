# `/deep/` inside a CSS value is replaced with a space

Minimal reproduction: with emulated view encapsulation, `/deep/` and `>>>` inside a
declaration value are replaced with a space. `url('/assets/deep/ocean.svg')` becomes
`url('/assets ocean.svg')`.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

The table calls `encapsulateStyle()` from `@angular/compiler`, which rewrites a style the
way the compiler does for a component. The box under the table uses the style from case 1
in a real component.

Expected: values are left alone, as in case 3. 22.1.8 leaves all three alone.

Actual: cases 1 and 2 lose the `/deep/` and `>>>` text, and the box has no image.
