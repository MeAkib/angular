import { NgFor } from '@angular/common';
import { Component, VERSION } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [NgFor],
  template: `
    <h1>NG8116 for *ngFor with a template binding</h1>
    <p>Angular {{ version }}</p>
    <p>The list below renders, but the build prints the NG8116 warning in the terminal.</p>

    <ng-template #tpl let-item>
      <li>{{ item }}</li>
    </ng-template>
    <ul>
      <ng-container *ngFor="let item of items; template: tpl" />
    </ul>
  `,
})
export class App {
  protected readonly version = VERSION.full;
  protected readonly items = ['one', 'two'];
}
