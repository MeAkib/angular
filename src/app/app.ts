import { Component, isDevMode, signal, VERSION } from '@angular/core';
import { applyEach, form, required } from '@angular/forms/signals';

type Step = { label: string; outcome: string; expected: string };

/** Runs `fn` and describes what happened. */
function attempt(fn: () => unknown): string {
  try {
    return `returned ${JSON.stringify(fn())}`;
  } catch (e) {
    return `threw ${(e as Error).name}: ${(e as Error).message}`;
  }
}

@Component({
  selector: 'app-root',
  template: `
    <h1>Signal forms: static error option in applyEach</h1>
    <p>Angular {{ version }}, dev mode: {{ devMode }}</p>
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
      vertical-align: top;
    }
  `,
})
export class App {
  protected readonly version = VERSION.full;
  protected readonly devMode = isDevMode();

  // The `error` option is a plain object.
  private readonly staticError = form(signal({ items: [{ name: '' }, { name: '' }] }), (p) => {
    applyEach(p.items, (item) => {
      required(item.name, { error: { kind: 'name-required', message: 'Name is required' } });
    });
  });

  // Control: the `error` option is a function that returns the same error.
  private readonly errorFn = form(signal({ items: [{ name: '' }, { name: '' }] }), (p) => {
    applyEach(p.items, (item) => {
      required(item.name, {
        error: () => ({ kind: 'name-required', message: 'Name is required' }),
      });
    });
  });

  protected readonly steps: Step[] = [
    {
      label: '1. static error: items[0].name().errors()',
      outcome: attempt(() =>
        this.staticError.items[0]
          .name()
          .errors()
          .map((e) => e.kind),
      ),
      expected: 'returned ["name-required"]',
    },
    {
      label: '2. static error: items[1].name().errors()',
      outcome: attempt(() =>
        this.staticError.items[1]
          .name()
          .errors()
          .map((e) => e.kind),
      ),
      expected: 'returned ["name-required"]',
    },
    {
      label: '3. static error: form().errorSummary()',
      outcome: attempt(() =>
        this.staticError()
          .errorSummary()
          .map((e) => e.kind),
      ),
      expected: 'returned ["name-required","name-required"]',
    },
    {
      label: '4. error function: items[1].name().errors()',
      outcome: attempt(() =>
        this.errorFn.items[1]
          .name()
          .errors()
          .map((e) => e.kind),
      ),
      expected: 'returned ["name-required"]',
    },
    {
      label: '5. error function: form().errorSummary()',
      outcome: attempt(() =>
        this.errorFn()
          .errorSummary()
          .map((e) => e.kind),
      ),
      expected: 'returned ["name-required","name-required"]',
    },
  ];
}
