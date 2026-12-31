import { afterNextRender, Component, ElementRef, inject, signal, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

@Component({
  selector: '[appLabel]',
  template: `<svg:text i18n x="0" y="20">Hello</svg:text>`,
})
export class Label {}

// For comparison: the same template on an HTML host.
@Component({
  selector: 'app-html-label',
  template: `<span i18n>Hello</span>`,
})
export class HtmlLabel {}

@Component({
  selector: 'app-root',
  imports: [Label, HtmlLabel],
  template: `
    <h1>SVG host with an i18n block</h1>
    <p>Angular {{ version }}</p>

    <svg width="200" height="30"><g appLabel></g></svg>
    <app-html-label />

    <h2>Elements after hydration</h2>
    <table>
      <thead>
        <tr>
          <th>Step</th>
          <th>Result</th>
          <th>Expected</th>
        </tr>
      </thead>
      <tbody>
        @for (step of steps(); track step.label) {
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
      </tbody>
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
  protected readonly steps = signal<Step[]>([]);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    afterNextRender(() => {
      const count = (selector: string) => String(host.querySelectorAll(selector).length);
      this.steps.set([
        { label: '<text> elements in <g appLabel>', outcome: count('svg text'), expected: '1' },
        {
          label: '<span> elements in <app-html-label>',
          outcome: count('app-html-label span'),
          expected: '1',
        },
      ]);
    });
  }
}
