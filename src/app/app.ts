import '@angular/compiler';

import { Component, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

/** Compiles `template` with the JIT compiler and describes what happened. */
function compile(template: string): string {
  class Sample {
    keys = ['a'];
  }
  Component({ template })(Sample);
  try {
    (Sample as any).ɵcmp; // the template is compiled on first access
    return 'compiled';
  } catch (e) {
    return `threw ${(e as Error).name}: ${(e as Error).message}`;
  }
}

function run(): Step[] {
  return [
    {
      label: '1. {{ keys.map(k => ({a: "Alpha", b: "Beta"})[k]) }}',
      outcome: compile('{{ keys.map(k => ({a: "Alpha", b: "Beta"})[k]) }}'),
      expected: 'compiled',
    },
    {
      label: '2. {{ keys.map(k => ({v: k})) }} (control)',
      outcome: compile('{{ keys.map(k => ({v: k})) }}'),
      expected: 'compiled',
    },
  ];
}

@Component({
  selector: 'app-root',
  template: `
    <h1>JIT: arrow function that returns a property of an object literal</h1>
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
