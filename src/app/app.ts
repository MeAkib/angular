import { HttpClient } from '@angular/common/http';
import { afterNextRender, Component, DOCUMENT, inject, signal, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

type CacheEntry = { u?: string };

@Component({
  selector: 'app-root',
  template: `
    <h1>HTTP transfer cache and the order of the server providers</h1>
    <p>Angular {{ version }}</p>
    <p>Response of /data.json: {{ data() }}</p>
    <table>
      <thead>
        <tr>
          <th>Step</th>
          <th>Result</th>
          <th>Expected</th>
        </tr>
      </thead>
      <tbody>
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
      </tbody>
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
  protected readonly data = signal('(loading)');
  protected readonly steps = signal<Step[]>([]);

  constructor() {
    inject(HttpClient)
      .get('/data.json')
      .subscribe((response) => this.data.set(JSON.stringify(response)));

    const document = inject(DOCUMENT);
    afterNextRender(() => {
      setTimeout(() => {
        // The transfer state the server sent, and the requests the browser made for the file.
        const state: Record<string, CacheEntry> = JSON.parse(
          document.getElementById('ng-state')?.textContent || '{}',
        );
        const stored = Object.values(state).find((entry) => typeof entry?.u === 'string')?.u;
        const requests = performance
          .getEntriesByType('resource')
          .filter((entry) => entry.name.endsWith('/data.json'));
        this.steps.set([
          {
            label: 'URL stored with the response in the transfer state',
            outcome: String(stored),
            expected: '/data.json',
          },
          {
            label: 'requests for /data.json made by the browser',
            outcome: String(requests.length),
            expected: '0',
          },
        ]);
      }, 1000);
    });
  }
}
