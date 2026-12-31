import { afterNextRender, Component, DOCUMENT, inject, signal, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

@Component({
  selector: 'app-root',
  template: `
    <h1>Server-rendered textarea with an empty interpolation</h1>
    <p>Angular {{ version }}</p>

    <textarea rows="2" cols="30">{{ note() }}</textarea>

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
  protected readonly note = signal('');
  protected readonly steps = signal<Step[]>([]);

  constructor() {
    const document = inject(DOCUMENT);
    afterNextRender(() => {
      // index.html stores the value the field had before the Angular bundle ran.
      const before = (document.defaultView as { valueBeforeHydration?: string } | null)
        ?.valueBeforeHydration;
      this.steps.set([
        {
          label: 'value of the field before hydration',
          outcome: JSON.stringify(before),
          expected: '""',
        },
        {
          label: 'value of the field after hydration',
          outcome: JSON.stringify(document.querySelector('textarea')!.value),
          expected: '""',
        },
      ]);
    });
  }
}
