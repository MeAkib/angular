import { Component, VERSION } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-home',
  template: `<p>If you can read this, the server finished rendering the page.</p>`,
})
export class Home {}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <h1>Server rendering after NG05703</h1>
    <p>Angular {{ version }}</p>
    <router-outlet />
  `,
})
export class App {
  protected readonly version = VERSION.full;
}
