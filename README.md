# NG8113 cannot be turned off without `strictTemplates`

Minimal reproduction: with `"strictTemplates": false`, the unused imports warning is
still reported, and the option that turns it off is rejected.

Run `npm install` and `npm start`, then read the warnings in the terminal. The
reproduction is in `src/app/app.ts`.

1. `tsconfig.json` has `"strictTemplates": false`. The build still prints:

   ```
   NG8113: All imports are unused
   ```

2. Add this to `angularCompilerOptions` in `tsconfig.json` to turn the warning off:

   ```json
   "extendedDiagnostics": {"checks": {"unusedStandaloneImports": "suppress"}}
   ```

   The build now fails:

   ```
   NG4003: Angular compiler option "extendedDiagnostics" is configured, however "strictTemplates" is disabled.
   ```

Expected: a way to turn the warning off without enabling `strictTemplates`.

Actual: the warning is reported, and suppressing it is an error.
