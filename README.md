# Enum member without an initializer is evaluated to its position

Minimal reproduction: when the compiler evaluates an enum member that has no initializer,
it uses the member's position in the enum instead of its value.

```ts
export enum Level {
  Low = 1,
  Mid,
  High,
}
export enum Mixed {
  A = 10,
  B = 20,
  C,
}
```

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: `high=3 mid=2 mixedC=21`, and `2` for the host attribute. The "Expected" column
is the same expression evaluated at runtime.

Actual: `high=2 mid=1 mixedC=2`, and `1` for the host attribute.

This only happens in AOT builds, which `npm start` uses.
