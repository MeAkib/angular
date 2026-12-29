import { HTTP_TRANSFER_CACHE_ORIGIN_MAP, provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(),
    provideHttpClient(),
    // Documented as server-only: Angular should throw NG02803 when it is provided on the client.
    {
      provide: HTTP_TRANSFER_CACHE_ORIGIN_MAP,
      useValue: { 'http://localhost:4000': 'https://example.com' },
    },
  ],
};
