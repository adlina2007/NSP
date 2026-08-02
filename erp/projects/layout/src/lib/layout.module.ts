import { NgModule } from '@angular/core';
import { LayoutRoutingModule } from './layout.routing';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzSliderModule } from 'ng-zorro-antd/slider';
import { CommonModule } from '@angular/common';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { AsyncService, CommonServicesModule, PrintTemplateService } from 'common-services';
import { AppMenuService, CategoriesService, UdtAdminService } from 'shareAdminAuthDashboard';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzFormModule } from 'ng-zorro-antd/form';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormAdminService, LoginRegisterService } from 'shareAdminAuthDashboard';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { DashboardModule } from 'dashboard';
import { administrationModule } from 'administration';
import { TasksModule, formsModule } from 'forms';
import { FinancialModule } from 'financial';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { UdtService } from './services/formUdt.service';
import { CommonModulesModule } from 'common-modules';
import { PersianDateService } from './services/persianDate.Service';
import { ChatModule } from 'chat';

import { PanelLayoutNewComponent } from './componentNew/panel-layout/panel-layoutNew.component';
import { AnalogClockNewComponent } from './componentNew/analogClock/AnalogClockNew.Component';
import { AppHeaderNewComponent } from './componentNew/app-header/app-headerNew.component';
import { MenuTriggerNewComponent } from './componentNew/menu-trigger/menu-triggerNew.component';
import { ProfileNewComponent } from './componentNew/profile/profileNew.component';
import { TopMenuNewComponent } from './componentNew/top-menu/top-menuNew.component';
import { LogoNewComponent } from './componentNew/logo/logoNew.component';
import { VersionNewComponent } from './componentNew/version/versionNew.component';
import { TabContainerNewComponent } from './componentNew/tab-container/tab-containerNew.component';
import { EditProfileNewComponent } from './componentNew/edit-profile/edit-profileNew.component';
import { AppToolsNewComponent } from './componentNew/app-tools/app-toolsNew.component';

import { AppMenuNewComponent } from './componentNew/app-menu/app-menuNew.component';
import { AppFooterComponent } from './componentNew/app-footer/app-footer.component';
import { AppMainNewComponent } from './componentNew/app-main/app-mainNew.component';
import { NotificationPanelComponent } from "./componentNew/notification-panel/notification-panel.component";
@NgModule({
  declarations: [PanelLayoutNewComponent, AnalogClockNewComponent, AppHeaderNewComponent, MenuTriggerNewComponent, ProfileNewComponent, TopMenuNewComponent, LogoNewComponent, AppMenuNewComponent, AppMainNewComponent, AppToolsNewComponent, EditProfileNewComponent, TabContainerNewComponent, VersionNewComponent, AppFooterComponent
  ],
  imports: [CommonModule, LayoutRoutingModule, CommonServicesModule, NzLayoutModule, NzMenuModule, NzSliderModule, NzModalModule, NzDropDownModule, NzToolTipModule, NzPopconfirmModule, NzFormModule, FormsModule, ReactiveFormsModule, NzTabsModule, formsModule, DashboardModule, administrationModule, TasksModule, FinancialModule, CommonModulesModule, formsModule, ChatModule, NotificationPanelComponent, NotificationPanelComponent],
  exports: [],
  providers: [AppMenuService, PersianDateService, LoginRegisterService, FormAdminService, UdtAdminService, CategoriesService, AsyncService, PrintTemplateService, UdtService]
})
export class LayoutModule { }
