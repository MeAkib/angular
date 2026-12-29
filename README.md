# Router: a `**` redirect truncates the URL being navigated

Minimal reproduction: with `{path: '**', redirectTo: 'home'}`, navigating to a URL that
contains a `home` segment (`/home/typo`) changes the `UrlTree` that is being navigated.
Events after `NavigationStart` report `url: '/'`, and the tree passed to
`navigateByUrl()` is modified. A URL without that segment (`/other/typo`) is not affected.

Run `npm install` and `npm start`, then open the page. The reproduction is in
`src/app/app.ts`.

Expected: `NavigationEnd.url` and the tree are `/home/typo`.

Actual: both are `/`.
