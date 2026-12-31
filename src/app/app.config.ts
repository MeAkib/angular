import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withHttpTransferCacheOptions } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // `ng serve` sends "Cache-Control: no-cache" with /data.json, and such responses are not put in the
    // transfer cache by default. The option only makes this app work with the dev server.
    provideClientHydration(withHttpTransferCacheOptions({ includeNonCacheableRequests: true })),
    provideHttpClient(withFetch()),
  ],
};
