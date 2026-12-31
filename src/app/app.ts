import { Component, Directive, inject, VERSION, ViewContainerRef } from '@angular/core';

// The directive only injects ViewContainerRef. It creates no views.
@Directive({ selector: '[appAnchor]' })
export class Anchor {
  readonly viewContainer = inject(ViewContainerRef);
}

@Component({
  selector: 'app-example',
  imports: [Anchor],
  template: `
    <ng-container appAnchor><b>content</b></ng-container>
    <p>after</p>
  `,
})
export class Example {}

// The same happens with NgTemplateOutlet (import it from @angular/common):
//
// <ng-template #t><i>from template</i></ng-template>
// <ng-container [ngTemplateOutlet]="t"><b>content</b></ng-container>
// <p>after</p>

@Component({
  selector: 'app-root',
  imports: [Example],
  template: `
    <h1>ng-container with content as a ViewContainerRef anchor</h1>
    <p>Angular {{ version }}</p>
    <p>Expected: no hydration error below or in the console.</p>
    <app-example />
  `,
})
export class App {
  protected readonly version = VERSION.full;
}
