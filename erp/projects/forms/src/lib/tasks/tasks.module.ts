import { CommonModule, DatePipe } from '@angular/common';
import { importProvidersFrom, NgModule } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FullCalendarModule } from '@fullcalendar/angular';
import { FullCalendarComponent } from './components/fullcalendar/fullcalendar.component';
import { AddTaskComponent } from './components/add-task/add-task.component';
import { TaskRegisterService } from './services/task-register';
import { NgxPermissionsModule } from 'ngx-permissions';
import { LookupsService } from 'common-services';
import { FormAdminService } from '../formAdmin/services/form-admin.service';
import { ListTaskComponent } from './components/list-task/list-task.component';
import { NzSelectModule, NzOptionContainerComponent } from 'ng-zorro-antd/select';
import { OwlDateTimeModule, OwlNativeDateTimeModule } from '@danielmoncada/angular-datetime-picker';
import { formsModule } from '../forms.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { IconSetComponent, JalaliDatePickerComponent } from 'common-modules';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { shareFormsArchiveModule } from 'shareFormsArchive';
import { NzResizableModule, NzResizeEvent } from 'ng-zorro-antd/resizable';
import { CommonModulesModule } from 'common-modules';

@NgModule({
    imports: [CommonModule, RouterOutlet, FullCalendarModule, NgxPermissionsModule.forChild(), NzSelectModule, OwlDateTimeModule, OwlNativeDateTimeModule, formsModule, NzPopconfirmModule, NzButtonModule, NzCollapseModule, ReactiveFormsModule, NzFormModule, NzResizableModule, JalaliDatePickerComponent, FormsModule, IconSetComponent, NzTableModule, NzDropDownModule, NzToolTipModule, NzOptionContainerComponent,
    shareFormsArchiveModule, CommonModulesModule],
    exports: [FullCalendarComponent],
    declarations: [FullCalendarComponent, AddTaskComponent, ListTaskComponent],
    providers: [TaskRegisterService, LookupsService, FormAdminService,  DatePipe],
})
export class TasksModule { }

