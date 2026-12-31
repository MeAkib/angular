import { Component } from '@angular/core';

// A component whose template throws in its first change detection pass. Loaded lazily by block A.
@Component({
  selector: 'app-bad',
  template: `{{ data.missing.value }}`,
})
export class Bad {
  protected readonly data: any = {};
}
