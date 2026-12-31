import { ApplicationConfig, ErrorHandler, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';

/** Copies every error to the <pre id="errors"> element of index.html, so it is visible on the page. */
class PageErrorHandler implements ErrorHandler {
  handleError(error: unknown): void {
    console.error(error);
    if (typeof document === 'undefined') {
      return; // server
    }
    const text = String((error as Error)?.message ?? error);
    const pre = document.getElementById('errors');
    if (pre && !pre.textContent!.includes(text)) {
      pre.textContent += text + '\n\n';
    }
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(),
    { provide: ErrorHandler, useClass: PageErrorHandler },
  ],
};
