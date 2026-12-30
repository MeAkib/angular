# Compile errors link to next.angular.dev in a stable release

Minimal reproduction: on a stable release, messages from the compiler link to
`next.angular.dev`. Extended diagnostics in the same build link to the versioned docs.

Run `npm install` and `npm start`, then read the warnings in the terminal. The
reproduction is in `src/app/app.ts`.

The build prints two warnings:

```
NG6100: Using 'module.id' for NgModule.id is a common anti-pattern that is ignored by the Angular compiler. Find more at https://next.angular.dev/errors/NG6100
NG8104: Attribute, style, and class bindings should be enclosed with square braces. For example, '[class.note]="true"'. Find more at https://v22.angular.dev/extended-diagnostics/NG8104
```

Expected: both link to `v22.angular.dev`.

Actual: NG6100 links to `next.angular.dev`. Errors such as NG2009 and NG8001 do the same.
