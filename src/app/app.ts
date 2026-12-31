import { afterNextRender, Component, DOCUMENT, inject, signal, VERSION } from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

/** When each block's component was hydrated (Date.now()). */
const hydratedAt: Record<string, number> = {};

@Component({
  selector: 'app-top',
  template: `top-level block: hydrate on idle(500)`,
})
export class Top {
  constructor() {
    afterNextRender(() => (hydratedAt['top'] = Date.now()));
  }
}

@Component({
  selector: 'app-nested',
  template: `nested block: hydrate on idle(700)`,
})
export class Nested {
  constructor() {
    afterNextRender(() => (hydratedAt['nested'] = Date.now()));
  }
}

@Component({
  selector: 'app-root',
  imports: [Top, Nested],
  template: `
    <h1>hydrate on idle with a timeout, in a nested block</h1>
    <p>Angular {{ version }}</p>
    <p>
      index.html replaces requestIdleCallback with a version that behaves like a busy page: a call
      without a timeout runs after 2 seconds, a call with a timeout runs when the timeout is over.
    </p>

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
    @defer (hydrate on idle(500)) {
      <app-top />
    }

    @defer (hydrate on interaction) {
      <div>
        outer block: hydrate on interaction
        @defer (hydrate on idle(700)) {
          <app-nested />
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

  constructor() {
    const document = inject(DOCUMENT);
    afterNextRender(() => {
      // index.html stores the start time and the options of every requestIdleCallback call.
      const page = document.defaultView as unknown as { pageStart: number; idleCalls: string[] };
      const after = (block: string) =>
        block in hydratedAt
          ? `hydrated after ${hydratedAt[block] - page.pageStart} ms`
          : 'not hydrated yet';
      setTimeout(() => {
        this.steps.set([
          {
            label: 'top-level block: hydrate on idle(500)',
            outcome: after('top'),
            expected: 'after about 500 ms',
          },
          {
            label: 'nested block: hydrate on idle(700)',
            outcome: after('nested'),
            expected: 'after about 700 ms',
          },
          {
            label: 'requestIdleCallback calls, in order',
            outcome: page.idleCalls.join(', '),
            expected: '(for information)',
          },
        ]);
      }, 3000);
    });
  }
}
