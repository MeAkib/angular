import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

/** A host that never resolves, so the request fails at the network level. */
const UNREACHABLE = 'https://example.invalid/api/data';

const describe = (e: HttpErrorResponse) => `statusText: ${e.statusText} | message: ${e.message}`;

@Component({
  selector: 'app-root',
  template: `
    <h1>HttpErrorResponse.message for a network error</h1>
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
  protected readonly steps = signal<Step[]>([]);

  constructor() {
    // 1. What the fetch backend builds when `fetch()` rejects.
    const built = new HttpErrorResponse({ url: '/api/data', status: 0, statusText: undefined });
    this.add({
      label: '1. new HttpErrorResponse({url, status: 0, statusText: undefined})',
      outcome: describe(built),
      expected:
        'statusText: Unknown Error | message: Http failure response for /api/data: 0 Unknown Error',
    });

    // 2. A real request that fails at the network level.
    inject(HttpClient)
      .get(UNREACHABLE)
      .subscribe({
        error: (e: HttpErrorResponse) =>
          this.add({
            label: `2. http.get('${UNREACHABLE}')`,
            outcome: describe(e),
            expected: `statusText: Unknown Error | message: Http failure response for ${UNREACHABLE}: 0 Unknown Error`,
          }),
      });
  }

  private add(step: Step) {
    this.steps.update((steps) => [...steps, step]);
  }
}
