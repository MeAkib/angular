# `FormBuilder.nonNullable.control()` throws for some options objects

Minimal reproduction: `fb.nonNullable.control(value, options)` throws when none of
`validators`, `asyncValidators` or `updateOn` is set in `options`, for example `{}` or
`{validators: undefined}`. The same call on a plain `FormBuilder` works (case 1), and so
does an options object with `updateOn` (case 2).

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: every case returns the control's value.

Actual: cases 3, 4 and 5 throw `TypeError: this.validator is not a function`.
