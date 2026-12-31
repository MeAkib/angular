import {
  afterNextRender,
  ApplicationRef,
  Component,
  ElementRef,
  inject,
  signal,
  VERSION,
  viewChild,
} from '@angular/core';
import { Big } from './big';

type Step = { label: string; outcome: string; expected: string };

@Component({
  selector: 'app-case',
  imports: [Big],
  template: `
    @defer (when go()) {
      <app-big />
    } @placeholder (minimum 100ms) {
      PLACEHOLDER
    } @loading (minimum 1s) {
      LOADING
    }
  `,
})
export class Case {
  readonly go = signal(false);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-root',
  imports: [Case],
  template: `
    <h1>&#64;loading minimum after a late &#64;placeholder timer</h1>
    <p>Angular {{ version }}</p>
    <p>The page triggers the block twice. It takes about three seconds.</p>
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
    @if (show()) {
      <app-case />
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
  protected readonly show = signal(false);
  private readonly current = viewChild(Case);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly appRef = inject(ApplicationRef);

  constructor() {
    afterNextRender(() => void this.run());
  }

  private async run(): Promise<void> {
    await this.measure('1. trigger 150 ms after the block was created', false);
    await this.measure('2. the same, but the 150 ms are one long task', true);
  }

  private async measure(label: string, longTask: boolean): Promise<void> {
    this.show.set(true); // creates the block: the placeholder is shown, with minimum 100ms
    await sleep(10);
    if (longTask) {
      const until = performance.now() + 150;
      while (performance.now() < until) {} // the placeholder timer is now overdue but has not run yet
    } else {
      await sleep(150);
    }

    const start = performance.now();
    this.current()!.go.set(true);
    this.appRef.tick(); // run change detection in the same task, as a zone.js app would after an event
    while (!this.host.textContent!.includes('MAIN CONTENT') && performance.now() - start < 3000) {
      await sleep(5);
    }
    const elapsed = Math.round(performance.now() - start);

    this.steps.update((steps) => [
      ...steps,
      { label, outcome: `main content shown after ${elapsed} ms`, expected: 'after about 1000 ms' },
    ]);
    this.show.set(false);
    await sleep(50);
  }
}
