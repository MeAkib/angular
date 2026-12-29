import {Component, linkedSignal, signal, VERSION} from '@angular/core';

type Step = {label: string; outcome: string};
type Item = {id: number; label?: string};

/** Runs `fn` and describes what happened. */
function attempt(fn: () => unknown): string {
  try {
    const value = fn();
    if (value === undefined) return 'returned';
    return `returned ${value instanceof Date ? value.toISOString() : JSON.stringify(value)}`;
  } catch (e) {
    return e === null ? 'threw null' : `threw ${(e as Error).name}: ${(e as Error).message}`;
  }
}

const parse = (s: string) => {
  const d = new Date(s);
  if (isNaN(d.getTime())) throw new Error('Invalid date');
  return d;
};

function run(): Step[] {
  const steps: Step[] = [];
  const raw = signal('not a date');

  // 1. Custom `equal` that calls a method on the previous value.
  const date = linkedSignal<string, Date>({
    source: raw,
    computation: parse,
    equal: (a, b) => a.getTime() === b.getTime(),
  });
  steps.push({label: '1. custom equal: date()', outcome: attempt(() => date())});
  steps.push({
    label: '1. custom equal: date.set(new Date(0))',
    outcome: attempt(() => date.set(new Date(0))),
  });
  steps.push({label: '1. custom equal: date() after set', outcome: attempt(() => date())});

  // 2. Same signal with the default equality.
  const date2 = linkedSignal<string, Date>({source: raw, computation: parse});
  steps.push({label: '2. default equal: date2()', outcome: attempt(() => date2())});
  steps.push({
    label: '2. default equal: date2.set(new Date(0))',
    outcome: attempt(() => date2.set(new Date(0))),
  });
  steps.push({label: '2. default equal: date2() after set', outcome: attempt(() => date2())});

  // 3. Custom `equal` that returns true for the internal marker.
  const id = signal(0);
  const item = linkedSignal<number, Item>({
    source: id,
    computation: (id) => {
      if (id === 0) throw new Error('no item');
      return {id};
    },
    equal: (a, b) => a.label === b.label,
  });
  steps.push({
    label: '3. equal returns true: item.set({id: 2})',
    outcome: attempt(() => item.set({id: 2})),
  });
  steps.push({label: '3. equal returns true: item() after set', outcome: attempt(() => item())});

  // 4. What `equal` receives as the previous value during `set()`.
  let received = '';
  const probe = linkedSignal<string, Date>({
    source: raw,
    computation: parse,
    equal: (a) => {
      received = String(a);
      return false;
    },
  });
  probe.set(new Date(0));
  steps.push({label: '4. first argument passed to equal', outcome: received});

  return steps;
}

@Component({
  selector: 'app-root',
  template: `
    <h1>linkedSignal: set() after a failed computation</h1>
    <p>Angular {{ version }}</p>
    <table>
      @for (step of steps; track step.label) {
        <tr>
          <td>{{ step.label }}</td>
          <td>
            <code>{{ step.outcome }}</code>
          </td>
        </tr>
      }
    </table>
  `,
  styles: `
    td {
      padding: 4px 12px;
      border-bottom: 1px solid #ddd;
    }
  `,
})
export class App {
  protected readonly version = VERSION.full;
  protected readonly steps = run();
}
