import { afterNextRender, Component, DOCUMENT, inject, signal, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

@Component({
  selector: 'app-root',
  template: `
    <h1>(focus) on a root element of a "hydrate on hover" block</h1>
    <p>Angular {{ version }}</p>

    @defer (hydrate on hover) {
      <input id="root" placeholder="1: root element" (focus)="log('input 1 focused')" />
    }

    @defer (hydrate on hover) {
      <div>
        <input id="nested" placeholder="2: nested element" (focus)="log('input 2 focused')" />
      </div>
    }

    <h2>jsaction attribute in the server HTML</h2>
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

    <h2>Focus handlers that ran</h2>
    <ul>
      @for (entry of entries(); track $index) {
        <li>{{ entry }}</li>
      }
    </ul>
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
  protected readonly entries = signal<string[]>([]);

  constructor() {
    const document = inject(DOCUMENT);
    afterNextRender(() => {
      // Read the attributes before the blocks are hydrated.
      const jsaction = (id: string) =>
        String(document.getElementById(id)?.getAttribute('jsaction'));
      this.steps.set([
        {
          label: 'input 1 (root element of its block)',
          outcome: jsaction('root'),
          expected: 'a list that includes focus:;',
        },
        { label: 'input 2 (nested in a div)', outcome: jsaction('nested'), expected: 'focus:;' },
      ]);
    });
  }

  protected log(entry: string): void {
    this.entries.update((entries) => [...entries, entry]);
  }
}
