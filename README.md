# `FormArray.reset()` throws when the value is `null`

Minimal reproduction: resetting a `FormArray` with `null` throws a `TypeError`. A nested
`FormGroup` reset with `null` works (case 3).

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: the array's controls are reset to `null`, as a nested group's controls are.

Actual: cases 1 and 2 throw `TypeError: Cannot read properties of null (reading '0')`.
