import { afterNextRender, Component, DOCUMENT, inject, signal, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

@Component({
  selector: 'app-same',
  template: `
    @defer (hydrate on interaction) {
      <p>outer content</p>
      @defer (hydrate on interaction) {
        <button id="same" (click)="add()">clicked {{ count() }} times</button>
      }
    }
  `,
})
export class Same {
  protected readonly count = signal(0);

  protected add(): void {
    this.count.update((value) => value + 1);
  }
}

// For comparison: the same template, but the inner block uses another trigger.
@Component({
  selector: 'app-different',
  template: `
    @defer (hydrate on interaction) {
      <p>outer content</p>
      @defer (hydrate on hover) {
        <button id="different" (click)="add()">clicked {{ count() }} times</button>
      }
    }
  `,
})
export class Different {
  protected readonly count = signal(0);

  protected add(): void {
    this.count.update((value) => value + 1);
  }
}

@Component({
  selector: 'app-root',
  imports: [Same, Different],
  template: `
    <h1>Nested &#64;defer blocks with the same hydrate trigger</h1>
    <p>Angular {{ version }}</p>
    <p>Click each button a few times. Expected: both count the clicks.</p>

    <h2>1. Outer and inner block use "hydrate on interaction"</h2>
    <app-same />

    <h2>2. Inner block uses "hydrate on hover" (for comparison)</h2>
    <app-different />

    <h2>Block id on each button in the server HTML</h2>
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
    const document = inject(DOCUMENT);
    afterNextRender(() => {
      // Read the attributes before anything is hydrated. Blocks are numbered d0 to d3 in template order.
      const ngb = (id: string) => `ngb="${document.getElementById(id)?.getAttribute('ngb')}"`;
      this.steps.set([
        { label: 'button 1', outcome: ngb('same'), expected: 'ngb="d1" (its own block)' },
        { label: 'button 2', outcome: ngb('different'), expected: 'ngb="d3" (its own block)' },
      ]);
    });
  }
}
