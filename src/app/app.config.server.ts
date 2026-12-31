import { APP_BASE_HREF } from '@angular/common';
import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    // An absolute base href on another origin than the request URL.
    // The router's first navigation is rejected with NG05703, and the render never settles.
    { provide: APP_BASE_HREF, useValue: 'https://www.example.com/' },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
