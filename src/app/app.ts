import { encapsulateStyle } from '@angular/compiler';
import { Component, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

const KEYFRAMES = '@keyframes spin { to { transform: rotate(1turn); } }';

/** What the compiler emits for a rule that follows the keyframes above. */
function emitted(rule: string): string {
  return encapsulateStyle(`${KEYFRAMES} ${rule}`, 'c0').replace(/^@keyframes .*? } } /, '');
}

function run(): Step[] {
  return [
    {
      label: '1. animation-name: spin !important',
      outcome: emitted('.box { animation-name: spin !important; }'),
      expected: '.box[_ngcontent-c0] { animation-name: _ngcontent-c0_spin !important; }',
    },
    {
      label: '2. Minified shorthand, spin!important',
      outcome: emitted('.box{animation:2s linear infinite spin!important}'),
      expected: '.box[_ngcontent-c0]{animation:2s linear infinite _ngcontent-c0_spin!important}',
    },
    {
      label: '3. animation-name: spin (control)',
      outcome: emitted('.box { animation-name: spin; }'),
      expected: '.box[_ngcontent-c0] { animation-name: _ngcontent-c0_spin; }',
    },
  ];
}

@Component({
  selector: 'app-root',
  template: `
    <h1>Keyframes name followed by !important</h1>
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
    <p>Both squares should rotate. The second one has "animation-name: spin !important".</p>
    <div class="box"></div>
    <div class="box important"></div>
  `,
  styles: `
    td,
    th {
      padding: 4px 12px;
      border-bottom: 1px solid #ddd;
      text-align: left;
    }
    @keyframes spin {
      to {
        transform: rotate(1turn);
      }
    }
    .box {
      display: inline-block;
      width: 40px;
      height: 40px;
      margin: 16px;
      background: #1976d2;
      animation: 2s linear infinite;
      animation-name: spin;
    }
    .important {
      animation-name: spin !important;
    }
  `,
})
export class App {
  protected readonly version = VERSION.full;
  protected readonly steps = run();
}
