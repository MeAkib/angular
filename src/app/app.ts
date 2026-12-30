import { Component, signal, VERSION } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>Diagnostic messages</h1>
    <p>Angular {{ version }}</p>
    <p>Nothing is wrong on this page. The build prints three warnings in the terminal.</p>

    <!-- 1. NG8109: the message ends with "count()}". -->
    <p>{{ count }}</p>

    <!-- 2. NG8104: the "attr." message has no "Find more at" link. -->
    <p attr.id="x">attr.id</p>

    <!-- 3. NG8111: the message has no "Find more at" link. -->
    <button (click)="() => onClick()">Click</button>
  `,
})
export class App {
  protected readonly version = VERSION.full;
  protected readonly count = signal(0);

  protected onClick(): void {}
}
