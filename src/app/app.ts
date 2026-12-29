import { NgComponentOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  inject,
  InjectionToken,
  Injector,
  NgModule,
  signal,
  Type,
  VERSION,
} from '@angular/core';

const TOKEN = new InjectionToken<string>('TOKEN');

@NgModule({ providers: [{ provide: TOKEN, useValue: 'from module' }] })
export class Mod {}

@Component({ template: 'token={{ token }}' })
export class Child {
  protected readonly token = inject(TOKEN, { optional: true }) ?? 'none';
}

/** The two inputs of one `ngComponentOutlet`. */
class Outlet {
  readonly component = signal<Type<unknown> | null>(null);
  readonly module = signal<Type<unknown> | undefined>(undefined);
}

@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: `
    <h1>NgComponentOutlet: module change while no component is set</h1>
    <p>Angular {{ version }}</p>
    <table>
      <tr>
        <th>Step</th>
        <th>Rendered</th>
        <th>Expected</th>
      </tr>
      <tr>
        <td>1. component and module set in the same pass</td>
        <td>
          <ng-container *ngComponentOutlet="same.component(); ngModule: same.module()" />
        </td>
        <td>token=from module</td>
      </tr>
      <tr>
        <td>2. module set first, component set in a later pass</td>
        <td>
          <ng-container *ngComponentOutlet="first.component(); ngModule: first.module()" />
        </td>
        <td>token=from module</td>
      </tr>
      <tr>
        <td>3. component and module set, both cleared, component set again</td>
        <td>
          <ng-container *ngComponentOutlet="cleared.component(); ngModule: cleared.module()" />
        </td>
        <td>token=none</td>
      </tr>
    </table>
  `,
  styles: `
    td,
    th {
      padding: 4px 12px;
      border-bottom: 1px solid #ddd;
      text-align: left;
    }
  `,
})
export class App {
  private readonly injector = inject(Injector);
  protected readonly version = VERSION.full;
  protected readonly same = new Outlet();
  protected readonly first = new Outlet();
  protected readonly cleared = new Outlet();

  constructor() {
    this.run();
  }

  private async run() {
    this.same.component.set(Child);
    this.same.module.set(Mod);
    this.first.module.set(Mod);
    this.cleared.component.set(Child);
    this.cleared.module.set(Mod);
    await this.rendered();

    this.first.component.set(Child);
    this.cleared.component.set(null);
    this.cleared.module.set(undefined);
    await this.rendered();

    this.cleared.component.set(Child);
  }

  /** Resolves after the next change detection pass. */
  private rendered() {
    return new Promise<void>((resolve) => afterNextRender(resolve, { injector: this.injector }));
  }
}
