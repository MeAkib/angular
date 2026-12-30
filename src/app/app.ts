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
      label: '1. @defer (when ) { <p>content</p> }',
      outcome: compile('@defer (when ) { <p>content</p> }'),
      expected: 'a template error that names the "when" trigger',
    },
    {
      label: '2. @if ( ) { <p>content</p> } (for comparison)',
      outcome: compile('@if ( ) { <p>content</p> }'),
      expected: 'a template error that names the block',
    },
    {
      label: '3. @for (key of keys; track ) { {{ key }} } (for comparison)',
      outcome: compile('@for (key of keys; track ) { {{ key }} }'),
      expected: 'a template error that names "track"',
    },
  ];
}

// In an AOT build the same template fails with TS2873. Uncomment to see it.
//
// @Component({selector: 'app-empty-when', template: `@defer (when ) { <p>content</p> }`})
// export class EmptyWhen {}

@Component({
  selector: 'app-root',
  template: `
    <h1>&#64;defer with an empty "when" expression</h1>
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
