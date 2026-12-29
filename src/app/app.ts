import { Location, LocationStrategy, PlatformLocation } from '@angular/common';
import { $locationShim, AngularJSUrlCodec } from '@angular/common/upgrade';
import { Component, inject, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

/** Runs `fn` and describes what happened. */
function attempt(fn: () => unknown): string {
  try {
    return `returned ${JSON.stringify(fn())}`;
  } catch (e) {
    return `threw ${(e as Error).name}: ${(e as Error).message}`;
  }
}

function run(): Step[] {
  // The AngularJS injector is only needed to hook into `$rootScope`. A promise that never
  // settles keeps the shim from asking for it.
  const $injector = new Promise(() => {});
  const $location = new $locationShim(
    $injector,
    inject(Location),
    inject(PlatformLocation),
    new AngularJSUrlCodec(),
    inject(LocationStrategy),
  );

  return [
    {
      label: '1. $location.host()',
      outcome: attempt(() => $location.host()),
      expected: 'returned "example.com"',
    },
    {
      label: '2. $location.protocol()',
      outcome: attempt(() => $location.protocol()),
      expected: 'returned "http"',
    },
    {
      label: '3. $location.port()',
      outcome: attempt(() => $location.port()),
      expected: 'returned 80',
    },
  ];
}

@Component({
  selector: 'app-root',
  template: `
    <h1>$locationShim.port() on a default port</h1>
    <p>Angular {{ version }}</p>
    <table>
      <tr>
        <th>Step</th>
        <th>Result</th>
        <th>Expected</th>
      </tr>
      @for (step of steps; track step.label) {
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
  protected readonly version = VERSION.full;
  protected readonly steps = run();
}
