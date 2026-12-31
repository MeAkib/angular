# Overlapping server renders lose `ngServerMode`

Minimal reproduction: when two server renders overlap and `ngServerMode` is not set at
build time, the render that finishes first resets the flag while the other one is still
running. The second render then runs browser-only code, such as `afterNextRender`
callbacks, on the server.

Run `npm install` and `npm start`. The reproduction is `repro.mjs`, a Node script; the
output is in the terminal.

Expected: `typeof ngServerMode` is `boolean` every time `<app-late>` is created, and no
`afterNextRender` callback runs.

Actual: in the slower of the two overlapping renders it is `undefined`, and the
`afterNextRender` callback runs:

```
One render:
  <app-late> created, typeof ngServerMode = boolean
Two overlapping renders (stable after 10 ms and after 100 ms):
  <app-late> created, typeof ngServerMode = boolean
  <app-late> created, typeof ngServerMode = undefined
  afterNextRender callback ran during server rendering
```

This is not an Angular CLI app on purpose. CLI builds set `ngServerMode` at build time,
and then this does not happen. It needs a setup where `platformServer()` is the first
code to set the flag, as in this script.
