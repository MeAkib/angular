# `DeferBlockFixture.getDeferBlocks()` throws when the block has not rendered anything

Minimal reproduction: calling `getDeferBlocks()` on the fixture of a `@defer` block that
has no `@placeholder` and has not been rendered throws a `TypeError`. With a
`@placeholder` it returns an empty array (case 2).

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/main.ts`: it runs `TestBed` in the page and prints the results, so no test runner is
needed.

Expected: case 1 returns an empty array.

Actual: case 1 throws `TypeError: Cannot read properties of undefined (reading '1')`.
