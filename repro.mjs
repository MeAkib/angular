import '@angular/compiler';

import {afterNextRender, Component, inject, PendingTasks, signal, VERSION} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {provideServerRendering, renderApplication} from '@angular/platform-server';

// This file is plain JavaScript, so the decorators are applied as function calls.

const Late = Component({selector: 'app-late', template: 'late'})(
  class Late {
    constructor() {
      console.log(`  <app-late> created, typeof ngServerMode = ${typeof globalThis.ngServerMode}`);
      afterNextRender(() => console.log('  afterNextRender callback ran during server rendering'));
    }
  },
);

/** An app that stays unstable for `delay` ms and then renders <app-late>. */
function makeApp(delay) {
  return Component({
    selector: 'app-root',
    imports: [Late],
    template: `@if (show()) { <app-late /> }`,
  })(
    class App {
      show = signal(false);

      constructor() {
        const done = inject(PendingTasks).add();
        setTimeout(() => {
          this.show.set(true);
          done();
        }, delay);
      }
    },
  );
}

function render(delay) {
  return renderApplication(
    (context) =>
      bootstrapApplication(makeApp(delay), {providers: [provideServerRendering()]}, context),
    {document: '<html><head></head><body><app-root></app-root></body></html>', url: '/'},
  );
}

console.log(`Angular ${VERSION.full}`);

console.log('One render:');
await render(10);

console.log('Two overlapping renders (stable after 10 ms and after 100 ms):');
await Promise.all([render(10), render(100)]);
