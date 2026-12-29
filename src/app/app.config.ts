import { PlatformLocation } from '@angular/common';
import { MOCK_PLATFORM_LOCATION_CONFIG, MockPlatformLocation } from '@angular/common/testing';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The URL from the `$locationShim.port()` docs, so the result does not depend on
    // where this app is served from.
    {
      provide: MOCK_PLATFORM_LOCATION_CONFIG,
      useValue: { startUrl: 'http://example.com/#/some/path?foo=bar&baz=xoxo' },
    },
    { provide: PlatformLocation, useClass: MockPlatformLocation },
  ],
};
