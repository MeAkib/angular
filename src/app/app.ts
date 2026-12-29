import { Component, inject, signal, VERSION } from '@angular/core';
import { NavigationEnd, NavigationStart, Router, RouterOutlet, Routes } from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';

type Step = { label: string; outcome: string; expected: string };

@Component({ template: 'home' })
export class Home {}

export const routes: Routes = [
  { path: 'home', component: Home },
  { path: '**', redirectTo: 'home' },
];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <h1>Wildcard redirect and the URL being navigated</h1>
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

    // 1. The URL contains the redirect target segment.
    await this.navigate('/home/typo');

    // 2. The URL does not contain it.
    await this.navigate('/other/typo');
  }

  private async navigate(url: string) {
    const tree = this.router.parseUrl(url);
    let start = '';
    let end = '';
    const subscription = this.router.events.subscribe((e) => {
      if (e instanceof NavigationStart) start = e.url;
      if (e instanceof NavigationEnd) end = e.url;
    });

    await this.router.navigateByUrl(tree);
    subscription.unsubscribe();

    this.steps.update((steps) => [
      ...steps,
      { label: `${url}: NavigationStart.url`, outcome: start, expected: url },
      { label: `${url}: NavigationEnd.url`, outcome: end, expected: url },
      { label: `${url}: tree.toString() afterwards`, outcome: tree.toString(), expected: url },
    ]);
  }
}
