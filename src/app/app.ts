import { AsyncPipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, VERSION } from '@angular/core';
import { of } from 'rxjs';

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
  const ref = inject(ChangeDetectorRef);
  const pipe = new AsyncPipe(ref);
  const fresh = new AsyncPipe(ref);
  const invalid = 'not an observable' as any;

  return [
    {
      label: '1. pipe.transform(invalid)',
      outcome: attempt(() => pipe.transform(invalid)),
      expected: 'threw NG02100 (invalid pipe argument)',
    },
    {
      label: '2. pipe.transform(invalid) again',
      outcome: attempt(() => pipe.transform(invalid)),
      expected: 'threw NG02100 (invalid pipe argument)',
    },
    {
      label: '3. pipe.transform(of(1))',
      outcome: attempt(() => pipe.transform(of(1))),
      expected: 'returned 1',
    },
    {
      label: '4. pipe.transform(null)',
      outcome: attempt(() => pipe.transform(null)),
      expected: 'returned null',
    },
    {
      label: '5. a new pipe: transform(of(1))',
      outcome: attempt(() => fresh.transform(of(1))),
      expected: 'returned 1',
    },
  ];
}

@Component({
  selector: 'app-root',
  template: `
    <h1>AsyncPipe after one invalid value</h1>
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
