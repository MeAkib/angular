import { Component, VERSION } from '@angular/core';

@Component({ selector: 'app-unused', template: '' })
export class Unused {}

@Component({
  selector: 'app-root',
  imports: [Unused],
  template: `
    <h1>NG8113 without strictTemplates</h1>
    <p>Angular {{ version }}</p>
    <p>
      Nothing is wrong on this page. The build prints the NG8113 warning in the terminal, and
      tsconfig.json cannot turn it off.
    </p>
  `,
})
export class App {
  protected readonly version = VERSION.full;
}
