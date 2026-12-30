# Small mistakes in diagnostic messages

Minimal reproduction of three diagnostic texts.

Run `npm install` and `npm start`, then read the warnings in the terminal. The
reproduction is in `src/app/app.ts`.

The build prints:

```
NG8109: count is a function and should be invoked: count()}. Find more at https://v22.angular.dev/extended-diagnostics/NG8109
NG8104: Static attributes should be written without the 'attr.' prefix. For example, id="x".
NG8111: Arrow function will not be invoked in this event listener. Did you intend to call a method?
```

1. NG8109 ends with a stray `}` after `count()`.
2. NG8104 has no "Find more at" link for `attr.`. The `class.` and `style.` messages have
   one.
3. NG8111 has no "Find more at" link.

Expected: `count()` without the brace, and a docs link on all three.
