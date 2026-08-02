import { ApplicationConfig, importProvidersFrom, provideZoneChangeDetection, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { BrowserAnimationsModule, provideAnimations } from '@angular/platform-browser/animations';

import { en_US, fa_IR, provideNzI18n } from 'ng-zorro-antd/i18n';
import { registerLocaleData } from '@angular/common';
import fa from '@angular/common/locales/fa';
import en from '@angular/common/locales/en';
import { provideNzConfig } from 'ng-zorro-antd/core/config';

import { NzResizableModule } from 'ng-zorro-antd/resizable';
import { provideServiceWorker } from '@angular/service-worker';

registerLocaleData(window.localStorage.getItem('language') == 'fa' ? fa : en);
export const appConfig: ApplicationConfig = {
  providers: [
    importProvidersFrom(NzResizableModule, BrowserAnimationsModule)
  ,
    provideRouter(routes), provideNzI18n(window.localStorage.getItem('language') == 'fa' ? fa_IR : en_US),
  provideAnimations(), provideZoneChangeDetection({ eventCoalescing: true })
    , provideRouter(routes)
    , provideNzConfig({
      message: {
        nzDuration: 2000 // Global duration set to 2 seconds
      }
    }), provideServiceWorker('ngsw-worker.js', {
            enabled: !isDevMode(),
            registrationStrategy: 'registerWhenStable:30000'
          }), provideServiceWorker('ngsw-worker.js', {
            enabled: !isDevMode(),
            registrationStrategy: 'registerWhenStable:30000'
          }),]
};
