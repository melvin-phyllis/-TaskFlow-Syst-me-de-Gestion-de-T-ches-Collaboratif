import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

// Register French locale for DatePipe
registerLocaleData(localeFr, 'fr-FR');

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
