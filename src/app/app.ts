import { DomElementSchemaRegistry } from '@angular/compiler';
import { Component, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

function run(): Step[] {
  const names = new DomElementSchemaRegistry().allKnownAttributesOfElement('label');
  const has = (name: string) => String(names.includes(name));

  return [
    { label: `1. includes('for')`, outcome: has('for'), expected: 'true' },
    { label: `2. includes('htmlFor')`, outcome: has('htmlFor'), expected: 'false' },
    { label: `3. includes('class')`, outcome: has('class'), expected: 'true' },
    { label: `4. includes('className')`, outcome: has('className'), expected: 'false' },
    { label: `5. includes('tabindex')`, outcome: has('tabindex'), expected: 'true' },
    { label: `6. includes('tabIndex')`, outcome: has('tabIndex'), expected: 'false' },
  ];
}

@Component({
  selector: 'app-root',
  template: `
    <h1>allKnownAttributesOfElement('label')</h1>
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
