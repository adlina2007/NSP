import { NgModule } from '@angular/core';
import { FormAdminService } from './services/form-admin.service';
import { LoginRegisterService } from './services/login-register.service';
import { CategoriesService } from './services/categories.service';
import { UdtAdminService } from './services/udt-admin.service';

@NgModule({
  declarations: [],
  imports: [],
  exports: [],
  providers: [ FormAdminService, UdtAdminService, LoginRegisterService, CategoriesService]
})
export class shareAdminAuthDashboardModule { }
