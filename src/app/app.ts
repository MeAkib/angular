import {
  Component,
  inject,
  Injectable,
  Injectable as NgInjectable,
  Injector,
  VERSION,
} from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Plain {
  readonly name = 'Plain';
}

@NgInjectable({ providedIn: 'root' })
export class Aliased {
  readonly name = 'Aliased';
}

// The second symptom is a build error (NG8110). Uncomment to see it.
//
// import {Component as NgComponent, input} from '@angular/core';
//
// @NgComponent({selector: 'app-aliased', template: '{{ value() }}'})
// export class AliasedComponent {
//   readonly value = input(1);
// }

type Step = { label: string; outcome: string; expected: string };

/** Runs `fn` and describes what happened. */
function attempt(fn: () => unknown): string {
  try {
    return `returned ${JSON.stringify(fn())}`;
  } catch (e) {
    return `threw ${(e as Error).name}: ${(e as Error).message}`;
  }
}

@Component({
  selector: 'app-root',
  template: `
    <h1>Decorators imported under an alias</h1>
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
  private readonly injector = inject(Injector);

  protected readonly version = VERSION.full;
  protected readonly steps: Step[] = [
    {
      label: '1. Inject a class decorated with @Injectable',
      outcome: attempt(() => this.injector.get(Plain).name),
      expected: 'returned "Plain"',
    },
    {
      label: '2. Inject a class decorated with @NgInjectable (Injectable as NgInjectable)',
      outcome: attempt(() => this.injector.get(Aliased).name),
      expected: 'returned "Aliased"',
    },
  ];
}
