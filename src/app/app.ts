import { Component, DOCUMENT, ElementRef, inject, OnInit, VERSION } from '@angular/core';

// Causes a hydration mismatch on purpose: a text node is added in front of the template's first element.
@Component({
  selector: 'app-example',
  template: `<div title="two words here"><span>world</span></div>`,
})
export class Example implements OnInit {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);

  ngOnInit(): void {
    this.host.insertBefore(
      this.document.createTextNode('Hello big wide world'),
      this.host.firstChild,
    );
  }
}

@Component({
  selector: 'app-root',
  imports: [Example],
  template: `
    <h1>Whitespace in hydration mismatch messages</h1>
    <p>Angular {{ version }}</p>
    <p>
      Expected: the NG0500 message below quotes "Hello big wide world" and title="two words here"
      with their spaces.
    </p>
    <app-example />
  `,
})
export class App {
  protected readonly version = VERSION.full;
}
