import { afterNextRender, Component, ElementRef, inject, signal, VERSION } from '@angular/core';
import { Bad } from './bad';

type Step = { label: string; outcome: string; expected: string };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-root',
  imports: [Bad],
  template: `
    <h1>An error in one &#64;defer (on idle) block</h1>
    <p>Angular {{ version }}</p>

    <h2>Blocks after two seconds</h2>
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

    <h2>The blocks</h2>
    <!-- Change "on idle" to "on timer(1ms)" on block A, and blocks B, C and D load. -->
    <div id="a">
      @defer (on idle; prefetch on immediate) {
        <app-bad />
      } @placeholder {
        placeholder A
      }
    </div>
    <div id="b">
      @defer (on idle) {
        content B
      } @placeholder {
        placeholder B
      }
    </div>
    <div id="c">
      @defer {
        content C
      } @placeholder {
        placeholder C
      }
    </div>
    @if (later()) {
      <div id="d">
        @defer (on idle) {
          content D
        } @placeholder {
          placeholder D
        }
      </div>
    }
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
  protected readonly later = signal(false);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    afterNextRender(() => void this.run());
  }

  private async run(): Promise<void> {
    await sleep(1000);
    this.later.set(true); // adds block D, one second after block A failed
    await sleep(1000);
    const text = (id: string) =>
      this.host.querySelector('#' + id)?.textContent?.trim() || '(nothing)';
    this.steps.set([
      { label: 'block B (on idle)', outcome: text('b'), expected: 'content B' },
      {
        label: 'block C (default trigger, which is on idle)',
        outcome: text('c'),
        expected: 'content C',
      },
      {
        label: 'block D (on idle, added after one second)',
        outcome: text('d'),
        expected: 'content D',
      },
    ]);
  }
}
