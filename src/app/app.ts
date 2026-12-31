import {
  afterNextRender,
  ApplicationRef,
  ChangeDetectorRef,
  Component,
  inject,
  signal,
  VERSION,
} from '@angular/core';

type Step = { label: string; outcome: string; expected: string };

/** Index of the destroy hooks in an LView (packages/core/src/render3/interfaces/view.ts, Angular 22.3). */
const ON_DESTROY_HOOKS = 21;

@Component({
  selector: 'app-root',
  template: `
    <h1>&#64;defer trigger in another view than the block</h1>
    <p>Angular {{ version }}</p>

    <button #trigger>load</button>
    @if (show()) {
      @defer (on interaction(trigger)) {
        MAIN
      } @placeholder {
        PLACEHOLDER
      }
    }

    <h2>Destroy hooks on this component's view</h2>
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
  protected readonly show = signal(true);
  private readonly appRef = inject(ApplicationRef);
  // The component's own view. `_lView` is private API, read here only to count the hooks.
  private readonly lView = (inject(ChangeDetectorRef) as unknown as { _lView: unknown[] })._lView;

  constructor() {
    afterNextRender(() => void this.run());
  }

  private hooks(): string {
    const hooks = this.lView[ON_DESTROY_HOOKS] as unknown[] | null;
    return `${hooks?.length ?? 0} destroy hook(s)`;
  }

  private async run(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 100)); // the trigger is registered after the first render
    const steps: Step[] = [
      { label: 'before', outcome: this.hooks(), expected: '1 destroy hook(s)' },
    ];
    for (let cycle = 1; cycle <= 50; cycle++) {
      this.show.set(false);
      await this.appRef.whenStable();
      this.show.set(true);
      await this.appRef.whenStable();
      if (cycle === 1 || cycle === 10 || cycle === 50) {
        steps.push({
          label: `after ${cycle} hide/show cycle(s)`,
          outcome: this.hooks(),
          expected: '1 destroy hook(s)',
        });
      }
    }
    this.steps.set(steps);
  }
}
