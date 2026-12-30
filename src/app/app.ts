import { Component, ElementRef, VERSION, viewChild } from '@angular/core';

export enum Level {
  Low = 1,
  Mid,
  High,
}

export enum Mixed {
  A = 10,
  B = 20,
  C,
}

// The compiler evaluates the template and the host attribute at build time.
@Component({
  selector: 'app-static',
  template: `high=${Level.High} mid=${Level.Mid} mixedC=${Mixed.C}`,
  host: { 'data-mid': `${Level.Mid}` },
})
export class Static {}

@Component({
  selector: 'app-root',
  imports: [Static],
  template: `
    <h1>Enum members without an initializer</h1>
    <p>Angular {{ version }}</p>
    <table>
      <tr>
        <th>Step</th>
        <th>Result</th>
        <th>Expected</th>
      </tr>
      <tr>
        <td>1. Template text built from the enums</td>
        <td>
          <code><app-static /></code>
        </td>
        <td>
          <code>{{ text }}</code>
        </td>
      </tr>
      <tr>
        <td>2. Host attribute built from Level.Mid</td>
        <td>
          <code>{{ attribute() }}</code>
        </td>
        <td>
          <code>{{ mid }}</code>
        </td>
      </tr>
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
  private readonly staticHost = viewChild.required(Static, { read: ElementRef });

  protected readonly version = VERSION.full;
  // The same expressions, evaluated by JavaScript when the app runs.
  protected readonly text = `high=${Level.High} mid=${Level.Mid} mixedC=${Mixed.C}`;
  protected readonly mid = `${Level.Mid}`;

  protected attribute(): string | null {
    return this.staticHost().nativeElement.getAttribute('data-mid');
  }
}
