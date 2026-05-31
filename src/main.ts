import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { appConfigMock } from './app/app.config.mock';
import { App } from './app/app';
import { environment } from './environments/environment';

const config = (environment as any).useMocks ? appConfigMock : appConfig;

bootstrapApplication(App, config).catch((err) => console.error(err));
