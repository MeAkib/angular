import { Component, NgModule, VERSION } from '@angular/core';

const module = { id: 'legacy' };

// 1. NG6100 is reported by the compiler itself. Its link goes to next.angular.dev.
@NgModule({ id: module.id })
export class LegacyModule {}

// 2. NG8104 is an extended diagnostic. Its link goes to the docs of this version.
@Component({
  selector: 'app-root',
  template: `
    <h1>Links in compile errors</h1>
    <p>Angular {{ version }}</p>
    <p class.note="true">
      Nothing is wrong on this page. The build prints two warnings in the terminal. Compare the
      "Find more at" links.
    </p>
  `,
})
export class App {
  protected readonly version = VERSION.full;
}
