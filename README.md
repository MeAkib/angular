# `<textarea>` shows `<!--ngetn-->` until the app hydrates

Minimal reproduction: a server-rendered `<textarea>` with an empty interpolation contains
the text `<!--ngetn-->` until the client app hydrates.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`; `src/index.html` has a small script that records the value of the
field before the Angular bundle runs.

Expected: the field is empty in the server-rendered page.

Actual: the server sends `<textarea><!--ngetn--></textarea>`. The content of a
`<textarea>` is parsed as text, so the marker is the value of the field until hydration
removes it. Look at the page source, or load the page with JavaScript disabled, to see
it.
