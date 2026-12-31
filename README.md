# `@defer (on interaction(ref))` leaves a destroy hook behind each time the block is re-created

Minimal reproduction: when the trigger element of a `@defer` block is in another view
than the block, every re-creation of the block leaves one more destroy hook on the
trigger's view.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

The block is inside an `@if`; its trigger, a button, is outside. The page hides and shows
the block 50 times without clicking the button, and counts the destroy hooks registered
on the component's view.

Expected: the count stays the same.

Actual: it grows by one per cycle: 1, 2, 11, 51.

The count is read from a private field (`lView[ON_DESTROY_HOOKS]`, index 21 in Angular
22.3), so it only works with the Angular version in `package-lock.json`.
