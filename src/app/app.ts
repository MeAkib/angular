import { Component, VERSION } from '@angular/core';
import { FormBuilder } from '@angular/forms';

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
  const fb = new FormBuilder();

  return [
    {
      label: "1. fb.control('x', {})",
      outcome: attempt(() => fb.control('x', {}).value),
      expected: 'returned "x"',
    },
    {
      label: "2. fb.nonNullable.control('x', {updateOn: 'blur'})",
      outcome: attempt(() => fb.nonNullable.control('x', { updateOn: 'blur' }).value),
      expected: 'returned "x"',
    },
    {
      label: "3. fb.nonNullable.control('x', {})",
      outcome: attempt(() => fb.nonNullable.control('x', {}).value),
      expected: 'returned "x"',
    },
    {
      label: "4. fb.nonNullable.control('x', {validators: undefined})",
      outcome: attempt(() => fb.nonNullable.control('x', { validators: undefined }).value),
      expected: 'returned "x"',
    },
    {
      label: "5. fb.nonNullable.group({a: ['x', {}]})",
      outcome: attempt(() => fb.nonNullable.group({ a: ['x', {}] }).value),
      expected: 'returned {"a":"x"}',
    },
  ];
}

@Component({
  selector: 'app-root',
  template: `
    <h1>FormBuilder.nonNullable.control() with an options object</h1>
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
