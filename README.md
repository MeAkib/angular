# Component on an SVG element with an i18n block is rendered twice after hydration

Minimal reproduction: a component whose host is an SVG element and whose template has an
`i18n` block ends up with its content twice after hydration, when `withI18nSupport()` is
not used.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: one `<text>` element inside `<g appLabel>`, as there is one `<span>` inside
`<app-html-label>`.

Actual: two `<text>` elements. They overlap, so the page looks right; the table on the
page counts them, and the elements panel shows both.

Without i18n hydration support the server marks such hosts with `ngSkipHydration`. The
HTML parser lower-cases the attribute name, and the lookup on the client is
case-sensitive for SVG elements.
