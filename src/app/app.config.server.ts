import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';

const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering()],
};

// The server providers come first here. With (appConfig, serverConfig), the order the CLI
// generates, the response of /data.json is served from the transfer cache on the client.
export const config = mergeApplicationConfig(serverConfig, appConfig);
