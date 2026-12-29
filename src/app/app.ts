import { Component, inject, signal, VERSION } from '@angular/core';
import { NavigationEnd, Route, Router, RouterOutlet, Routes } from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';

type Step = { label: string; outcome: string; expected: string };

@Component({ selector: 'app-home', template: 'home' })
export class Home {}

@Component({ selector: 'app-maintenance', template: 'maintenance' })
export class Maintenance {}

@Component({
  selector: 'app-a',
  imports: [RouterOutlet],
  template: `a [<router-outlet />] [<router-outlet name="aux" />]`,
})
export class A {}

@Component({ selector: 'app-b', template: 'b' })
export class B {}

@Component({ selector: 'app-c', template: 'c' })
export class C {}

const home: Route = { path: '', pathMatch: 'full', component: Home };
const maintenance: Route = { path: '**', component: Maintenance, canMatch: [() => false] };
const a: Route = {
  path: 'a',
  component: A,
  children: [
    { path: 'b', component: B },
    { path: 'c', outlet: 'aux', component: C },
  ],
};

/** The rejected `**` route is listed before `a`. */
export const routes: Routes = [home, maintenance, a];

/** The same routes with `**` listed last. */
const wildcardLast: Routes = [home, a, maintenance];

const URL = '/a/(b//aux:c)';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <h1>A rejected wildcard route and child outlets</h1>
    <p>Angular {{ version }}</p>
    <table>
      <tr>
        <th>Step</th>
        <th>Result</th>
        <th>Expected</th>
      </tr>
      @for (step of steps(); track step.label) {
        <tr>
          <td>{{ step.label }}</td>
          <td>
            <code>{{ step.outcome }}</code>
          </td>
          <td>
            <code>{{ step.expected }}</code>
          </td>
        </tr>
      }
    </table>
    <router-outlet />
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
  private readonly router = inject(Router);
  protected readonly version = VERSION.full;
  protected readonly steps = signal<Step[]>([]);

  constructor() {
    this.run();
  }

  private async run() {
    // Wait for the initial navigation.
    await firstValueFrom(this.router.events.pipe(filter((e) => e instanceof NavigationEnd)));

    // 1. The rejected `**` route comes before `a`.
    await this.router.navigateByUrl(URL);
    this.add(`1. '**' before 'a': router.url after navigating to ${URL}`);

    // 2. The same routes with `**` last.
    this.router.resetConfig(wildcardLast);
    await this.router.navigateByUrl('/');
    await this.router.navigateByUrl(URL);
    this.add(`2. '**' last: router.url after navigating to ${URL}`);
  }

  private add(label: string) {
    this.steps.update((steps) => [...steps, { label, outcome: this.router.url, expected: URL }]);
  }
}
