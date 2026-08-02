import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxPermissionsModule } from 'ngx-permissions';
import { CreateFormComponent } from './components/createForm/createForm.component';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { CreateUdtComponent } from './components/createUdt/createUdt.component';
import { FormAdminService } from './services/form-admin.service';
import { FieldConfigSettingComponent } from './components/fieldConfigSetting/fieldConfigSetting.component';
import { CollapseComponent } from './components/collapse/collapse.component';
import { TableListComponent } from './components/tableList/tableList.component';
import { UploderComponent } from './components/uploder/uploder.component';
import { LookupTypeComponent } from './components/lookupType/lookupType.component';
import { LookupsService ,FormsHttpService} from 'common-services';
import { FormSectionComponent } from './components/formSection/formSection.component';
import { IconstHttpService } from '../services/Icons.http.service';
import { ConstantValueComponent } from './components/constantValue/constantValue.component';
import { constantValueService } from './services/constantValue.service';
import { RulesEngineComponent } from './components/RulesEngine/rulesEngine.component';
import { FieldValidatorsComponent } from './components/fieldValidators/fieldValidators.component';
import { AppMenuSettingComponent } from './components/app-menu-setting/app-menu-setting.component';
import { IconSetComponent, JalaliDatePickerComponent } from 'common-modules';
import { NzTreeModule } from 'ng-zorro-antd/tree';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { TableRolesService } from './services/table-roles.service';
import { UdtService } from '../services/udt.service';
import { FormChartComponent } from './components/form-chart/form-chart.component';
import { NzCardModule } from 'ng-zorro-antd/card';
import { ChartHttpService } from './services/chart.http.service';
import { ResourcesService } from './services/resources.service';
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';

@NgModule({
  declarations: [
    CreateFormComponent,  CreateUdtComponent, UploderComponent, TableListComponent, FieldConfigSettingComponent,
    CollapseComponent, FieldValidatorsComponent, LookupTypeComponent, FormSectionComponent,
    ConstantValueComponent, RulesEngineComponent, AppMenuSettingComponent,FormChartComponent
  ],
  imports: [CommonModule,NzAutocompleteModule, NgxPermissionsModule.forChild(),NzCardModule,
    NzStepsModule,  IconSetComponent, NzTreeModule, NzPopconfirmModule, NzModalModule, NzSelectModule, ReactiveFormsModule, NzInputModule,
    NzInputModule, NzToolTipModule, NzTableModule, NzFormModule, NzSwitchModule, NzButtonModule, NzCollapseModule, NzSpinModule,NzRadioModule
    ,JalaliDatePickerComponent, NzModalModule , NzDropDownModule, 
  ],
  exports: [TableListComponent,CreateUdtComponent,AppMenuSettingComponent,RulesEngineComponent,LookupTypeComponent,ConstantValueComponent
    ,FormSectionComponent,CreateFormComponent],
  providers: [FormAdminService, FormsHttpService, LookupsService,ResourcesService, IconstHttpService, constantValueService,TableRolesService,UdtService,ChartHttpService]
})
export class FormAdminModule { }
