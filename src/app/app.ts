import { encapsulateStyle } from '@angular/compiler';
import { Component, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

/** What the compiler emits for a component style with emulated encapsulation. */
function emitted(css: string): string {
  return encapsulateStyle(css, 'c0');
}

function run(): Step[] {
  return [
    {
      label: '1. url() with a folder called "deep"',
      outcome: emitted(`.hero { background-image: url('/assets/deep/ocean.svg'); }`),
      expected: `.hero[_ngcontent-c0] { background-image: url('/assets/deep/ocean.svg'); }`,
    },
    {
      label: '2. content: ">>>"',
      outcome: emitted(`.next::after { content: ">>>"; }`),
      expected: `.next[_ngcontent-c0]::after { content: ">>>"; }`,
    },
    {
      label: '3. url() with another folder name (control)',
      outcome: emitted(`.hero { background-image: url('/assets/shallow/ocean.svg'); }`),
      expected: `.hero[_ngcontent-c0] { background-image: url('/assets/shallow/ocean.svg'); }`,
    },
  ];
}

@Component({
  selector: 'app-root',
  template: `
    <h1>/deep/ inside a CSS value</h1>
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
    <p>This box has the style from case 1. It should show a blue image.</p>
    <div class="hero"></div>
  `,
  styles: `
    td,
    th {
      padding: 4px 12px;
      border-bottom: 1px solid #ddd;
      text-align: left;
    }
    .hero {
      width: 240px;
      height: 80px;
      border: 1px solid #999;
      background-image: url('/assets/deep/ocean.svg');
    }
  `,
})
export class App {
  protected readonly version = VERSION.full;
  protected readonly steps = run();
}
