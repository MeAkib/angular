# Hydration mismatch messages lose all whitespace

Minimal reproduction: the NG0500 message removes every space from the text and the
attributes it quotes.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`. The component causes a hydration mismatch on purpose, by inserting the
text node "Hello big wide world" before its first element.

Expected: the message quotes the text and the attribute as they are, for example
`"Hello big wide world"` and `title="two words here"`.

Actual: the message, shown at the bottom of the page and in the console, says
`"Hellobigwideworld"` and `title="twowordshere"`.
