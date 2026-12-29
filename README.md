# `NgComponentOutlet` ignores a module change made while no component is set

Minimal reproduction: `NgComponentOutlet` only picks up a change of
`ngComponentOutletNgModule` in the change detection pass where a component is set as well.
`Child` shows the value of a token that only the module provides.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: case 2 renders `token=from module`, and case 3 renders `token=none`.

Actual: case 2 renders `token=none` (the module is ignored), and case 3 renders
`token=from module` (the old module is reused).
