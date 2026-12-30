# `allKnownAttributesOfElement()` returns property names

Minimal reproduction: `DomElementSchemaRegistry.allKnownAttributesOfElement()` should
return attribute names such as `for` and `class`. It returns the DOM property names
`htmlFor` and `className`.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: the list for `label` has `for`, `class` and `tabindex`.

Actual: it has `htmlFor`, `className` and `tabIndex`.
