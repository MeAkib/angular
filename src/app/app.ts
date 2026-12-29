import { Component, VERSION } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';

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
  // 1. A group with an array, reset with data where the array is null.
  const form = new FormGroup({ items: new FormArray([new FormControl('a')]) });

  // 2. The array on its own.
  const array = new FormArray([new FormControl('a')]);

  // 3. A nested group handles the same input.
  const nested = new FormGroup({ inner: new FormGroup({ x: new FormControl('a') }) });

  return [
    {
      label: '1. form.reset({items: null})',
      outcome: attempt(() => {
        form.reset({ items: null } as any);
        return form.value;
      }),
      expected: 'returned {"items":[null]}',
    },
    {
      label: '2. array.reset(null)',
      outcome: attempt(() => {
        array.reset(null as any);
        return array.value;
      }),
      expected: 'returned [null]',
    },
    {
      label: '3. nested group: form.reset({inner: null})',
      outcome: attempt(() => {
        nested.reset({ inner: null } as any);
        return nested.value;
      }),
      expected: 'returned {"inner":{"x":null}}',
    },
  ];
}

@Component({
  selector: 'app-root',
  template: `
    <h1>FormArray.reset() with null</h1>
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
