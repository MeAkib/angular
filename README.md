# NG8116 false positive for `*ngFor` with a `template:` binding

Minimal reproduction: `*ngFor="let item of items; template: tpl"` sets the `ngForTemplate`
input of `NgForOf`, which is imported. The build reports it as a missing directive.

Run `npm install` and `npm start`, then read the warnings in the terminal. The
reproduction is in `src/app/app.ts`.

The page renders the list, and the build prints:

```
NG8116: A structural directive `ngForTemplate` was used in the template without a corresponding import in the component. Make sure that the directive is included in the `@Component.imports` array of this component. Find more at https://v22.angular.dev/extended-diagnostics/NG8116
```

Expected: no warning, as for `ngForOf` and `ngForTrackBy`.

Actual: the warning above.
