import { afterNextRender, Component, signal, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

const BLOCKS = [
  { id: 'a', label: '1. on immediate, with @placeholder' },
  { id: 'b', label: '2. on immediate, with @placeholder and @loading' },
  { id: 'c', label: '3. when <already true>, with @placeholder' },
  { id: 'd', label: '4. when <false>, with @placeholder' },
];

@Component({
  selector: 'app-root',
  template: `
    <h1>&#64;defer placeholder in the server-rendered HTML</h1>
    <p>Angular {{ version }}</p>
    <p>What the server sent for each block (this page fetches its own HTML):</p>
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

    <!-- The blocks. They are hidden because the client replaces them at once; the table shows the server HTML. -->
    <div hidden>
      <div id="a">
        @defer (on immediate) {
          <b>MAIN</b>
        } @placeholder {
          <i>PLACEHOLDER</i>
        }
      </div>
      <div id="b">
        @defer (on immediate) {
          <b>MAIN</b>
        } @placeholder {
          <i>PLACEHOLDER</i>
        } @loading {
          <u>LOADING</u>
        }
      </div>
      <div id="c">
        @defer (when ready) {
          <b>MAIN</b>
        } @placeholder {
          <i>PLACEHOLDER</i>
        }
      </div>
      <div id="d">
        @defer (when notReady) {
          <b>MAIN</b>
        } @placeholder {
          <i>PLACEHOLDER</i>
        }
      </div>
    </div>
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
  protected readonly ready = true;
  protected readonly notReady = false;

  constructor() {
    afterNextRender(async () => {
      // Fetch this page again and read the blocks from the server-rendered HTML.
      const html = await (await fetch(location.href)).text();
      const page = new DOMParser().parseFromString(html, 'text/html');
      this.steps.set(
        BLOCKS.map(({ id, label }) => ({
          label,
          outcome: withoutComments(page.getElementById(id)!.innerHTML) || '(nothing)',
          expected: '<i>PLACEHOLDER</i>',
        })),
      );
    });
  }
}

/** Drops the comment nodes and the style-scoping attributes Angular adds. */
function withoutComments(html: string): string {
  return html
    .replace(/<!--.*?-->/g, '')
    .replace(/ _ngcontent-[\w-]+=""/g, '')
    .trim();
}
