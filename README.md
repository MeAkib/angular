# `<ng-container>` with content as a `ViewContainerRef` anchor fails hydration

Minimal reproduction: an `<ng-container>` that has its own content and a directive that
injects `ViewContainerRef` cannot be hydrated.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: the page hydrates without errors.

Actual: hydration fails with
`NG0500: During hydration Angular expected a comment node but found <b>`. The error is
shown at the bottom of the page and in the console.

The directive creates no views; it only injects `ViewContainerRef`. `NgTemplateOutlet` on
an `<ng-container>` with content fails the same way (commented out in `src/app/app.ts`).
Without the content inside the `<ng-container>`, both hydrate fine.
