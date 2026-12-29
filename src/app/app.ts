import { Component, VERSION } from '@angular/core';
import { MockPlatformLocation } from '@angular/common/testing';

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
  // 1. Nothing to go forward to.
  const fresh = new MockPlatformLocation();

  // 2. One entry to go forward to, then one call too many.
  const visited = new MockPlatformLocation();
  visited.pushState(null, '', '/a');
  visited.back();
  visited.forward();

  // 3. historyGo() at the end of the history.
  const viaGo = new MockPlatformLocation();

  return [
    {
      label: '1. new location: forward(), then pathname',
      outcome: attempt(() => {
        fresh.forward();
        return fresh.pathname;
      }),
      expected: 'returned "/"',
    },
    {
      label: '2. pushState, back, forward: forward() again, then pathname',
      outcome: attempt(() => {
        visited.forward();
        return visited.pathname;
      }),
      expected: 'returned "/a"',
    },
    {
      label: '3. new location: historyGo(1), then pathname',
      outcome: attempt(() => {
        viaGo.historyGo(1);
        return viaGo.pathname;
      }),
      expected: 'returned "/"',
    },
  ];
}

@Component({
  selector: 'app-root',
  template: `
    <h1>MockPlatformLocation.forward() at the end of the history</h1>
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
