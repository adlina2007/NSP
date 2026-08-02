
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { NzInputModule } from 'ng-zorro-antd/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { CommonServicesModule} from 'common-services';
import { CompanyAdminComponent } from './components/company-admin/company-admin.component';
import { AdministrationService } from './administration.service';
import { UserManagementComponent } from './components/user-management/user-management.component';
import { RoleManagementComponent } from './components/role-management/role-management.component';
import { UserManagementModalComponent } from './components/user-management-modal/user-management-modal.component';
import { RoleManagementModalComponent } from './components/role-management-modal/role-management-modal.component';
import { UserRolesComponent } from './components/user-roles/user-roles.component';
import { RoleUsersComponent } from './components/role-users/role-users.component';
import { RoleClaimsComponent } from './components/role-claims/role-claims.component';
import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { CompanyInfoComponent } from './components/company-info/company-info.component';
import { GroupManagementComponent } from './components/group-management/group-management.component';
import { GroupManagementModalComponent } from './components/group-management-modal/group-management-modal.component';
import { GroupRolesComponent } from './components/group-roles/group-roloes.component';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { IconSetComponent } from 'common-modules';
import { JalaliDatePickerComponent } from 'common-modules';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { RoleClaimsSystemComponent } from './components/role-claims-System/role-claims-System.component';
import { GroupUsersComponent } from './components/group-users/group-Users.component';
import { GroupClaimsComponent } from './components/group-claims/group-claims.component';
import { GroupClaimsSystemComponent } from './components/group-claims-system/group-claims-system.component';

@NgModule({
    imports: [
        CommonModule, ReactiveFormsModule, FormsModule, NzInputModule, NzFormModule,NzButtonModule,CommonServicesModule,JalaliDatePickerComponent,NzTabsModule,NzDividerModule ,IconSetComponent,NzTableModule,NzDropDownModule,NzToolTipModule,NzSwitchModule ,NzPopconfirmModule,NzSelectModule ,NzModalModule         
    ],
    exports: [CompanyAdminComponent,ChangePasswordComponent],
    declarations: [
        CompanyAdminComponent,UserManagementComponent,RoleManagementComponent,UserManagementModalComponent,RoleManagementModalComponent, UserRolesComponent,RoleUsersComponent,RoleClaimsComponent,RoleClaimsSystemComponent,ChangePasswordComponent,CompanyInfoComponent,
    GroupManagementComponent,GroupManagementModalComponent, GroupRolesComponent,GroupUsersComponent,GroupClaimsComponent,GroupClaimsSystemComponent],
    providers: [
        AdministrationService        
    ],
})
export class administrationModule { }
