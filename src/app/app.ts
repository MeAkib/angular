import { HttpClient } from '@angular/common/http';
import { Component, inject, signal, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

const describe = (error: Error | null) =>
  error?.message.includes('NG02803') ? 'failed with NG02803' : 'no NG02803 error';

@Component({
  selector: 'app-root',
  template: `
    <h1>HTTP_TRANSFER_CACHE_ORIGIN_MAP provided on the client</h1>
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
    // Requested while the transfer cache is still active (before the app is stable).
    const label = "1. http.get('favicon.ico') during bootstrap";
    const expected = 'failed with NG02803';

    inject(HttpClient)
      .get('favicon.ico', { responseType: 'blob' })
      .subscribe({
        next: () => this.steps.set([{ label, outcome: describe(null), expected }]),
        error: (e: Error) => this.steps.set([{ label, outcome: describe(e), expected }]),
      });
  }
}
