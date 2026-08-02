import { importProvidersFrom, NgModule } from '@angular/core';
import { BaseService } from './services/base.service';
import { TestService } from './services/test.service';
//import { IDBService } from './services/idb-service';
import { StorageService } from './services/storage.service';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { SettingsService } from './services/settings.service';
import { ArraysService } from './services/arrays.service';
import { GuardService } from './services/guard.service';
import { NgxPermissionsModule } from 'ngx-permissions';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { LanguageService } from './services/language.service';
import { BridgeService } from './services/bridge.service';
import { AsyncService } from './services/async.service';
import { ParserService } from './services/parser.service';
import { PrintTemplateService } from './services/print-template.service';
import { FileHelperService } from './services/file-helper.service';
import { FormsHttpService } from './services/forms-http.service';
import { LookupsService } from './services/lookup.service';
import { NotificationHubService } from './services/notificationhub.service';
import { ChatService } from './services/reminderService';
import { TaskRegisterService } from './services/task-register';
import { toJalaliPipe } from './pipes/to-jalali.pipe';
import { IDBCoreTablesService } from './services/idbCoreTables-service';


@NgModule({
  declarations: [toJalaliPipe],
  imports: [NzModalModule],
  exports: [NgxPermissionsModule,toJalaliPipe],
  providers: [provideHttpClient(withInterceptorsFromDi())
    , importProvidersFrom(NgxPermissionsModule.forRoot())
    , BaseService,
     //IDBService,
     IDBCoreTablesService
    , { provide: StorageService, useFactory: () => new StorageService() }
    , TestService, SettingsService, ArraysService, GuardService, LanguageService
    , BridgeService, ParserService, AsyncService, PrintTemplateService, FileHelperService,FormsHttpService,LookupsService
     , ChatService,NotificationHubService,TaskRegisterService, toJalaliPipe]
})
export class CommonServicesModule { }
