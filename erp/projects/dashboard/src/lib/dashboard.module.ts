
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxPermissionsModule } from 'ngx-permissions';
import { Connections_SqlService } from './services/connections.sql.service';
import { ReportsService } from './services/reports.service';
import { ResourcesService } from './services/resources.service';
import { FormsService } from './services/metadata.service';
import { OwlDateTimeModule, OwlNativeDateTimeModule } from '@danielmoncada/angular-datetime-picker';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { DesktopComponent } from './components/endUser/desktop/desktop.component';
import { IconSetComponent, JalaliDatePickerComponent ,ToGregorianPipe,RelativeTimePipe} from 'common-modules';
import { IconstHttpService } from '../lib/services/Icons.http.service';
import { UdtService } from '../lib/services/formUdt.service';
/* widget modules */
import { FilterWidgetComponent } from './components/endUser/widgets/filter-widget/filter-widget.component';
import { GridWidgetComponent } from './components/endUser/widgets/grid-widget/grid-widget.component';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ChartWidgetComponent } from './components/endUser/widgets/chart-widget/chart-widget.component';
import { NumberWidgetComponent } from './components/endUser/widgets/number-widget/number-widget.component';
import { CommonModulesModule } from 'common-modules';
import { PrivateFilterComponent } from './components/endUser/widgets/private-Filter/private-Filter.component';
import { WidgetContainerComponent } from './components/endUser/widgets/widget-container/widget-container.component';
import { ChartPickerComponent } from './components/admin/components/chartPicker/chartPicker.component';
import { ChartConfigComponent } from './components/admin/components/chartConfig/chartConfig.component';
import { AddFilterComponent } from './components/admin/components/addFilter/addFilter.component';
import { FilterDashboardConfigComponent } from './components/admin/components/filterDashboardConfig/filterDashboardConfig.component';
import { CategoriesComponent } from './components/admin/components/categories/categories.component';
import { ConnectionsComponent } from './components/admin/components/connections/connections.component';
import { SqlConnectionComponent } from './components/admin/components/modals/sql-connection.component/sql-connection.component';
import { ReportListComponent } from './components/admin/components/report-list/report-list.component';
import { AddGridComponent } from './components/admin/components/addGrid/addGrid.component';
import { ReportRenderComponent } from './components/admin/components/modals/report-render.component/report-render.component';
import { ResourcesComponent } from './components/admin/components/resources/resources.component';
import { SqlEditorComponent } from './components/admin/components/sql-editor-component/sql-editor.component';
import { CronExpressionPickerComponent } from './components/admin/components/cronExpressionPicker/cron-expression-picker/cron-expression-picker.component';
import { ResourceListComponent } from './components/admin/components/resource-list/resource-list.component';
import { ResourceSearchComponent } from './components/admin/components/modals/resource-search/resource-search.component';
import { ResourceHealthCheckComponent } from './components/admin/components/modals/resource-health-check/resource-health-check.component';
import { ResourceDataListComponent } from './components/admin/components/modals/resource-data-list/resource-data-list.component';
import { AddWidgetComponent } from './components/admin/components/addWidget/addWidget.component';
import { AddNumberComponent } from './components/admin/components/addNumber/addNumber.component';
import { AddFormComponent } from './components/admin/components/addForm/addForm.componet';
import { ExcelDatatypesConfirmComponent } from './components/admin/components/modals/excel-datatypes-confirm/excel-datatypes-confirm.component';
import { BrowserModule } from '@angular/platform-browser';
import { ResourceEditQueryComponent } from './components/admin/components/modals/resource-edit-query/resource-edit-query.component';
import { MapWidgetComponent } from './components/endUser/widgets/map-widget/map.component';
import { ChatModule } from 'chat';
import { AddReportComponent } from './components/admin/components/addReport/add-report.component';
import { ReportWidgetComponent } from './components/endUser/widgets/report-widget/report-widget.component';
import { MainDashboardComponent } from './components/endUser/main-dashboard/main-dashboard.component';
import { NumberWidgetMainComponent } from './components/endUser/widgets/number-widgetMain/number-widgetMain.component';
import { AddFlowComponent } from './components/admin/components/addFlow/add-flow.component';
import { FlowWidgetComponent } from './components/endUser/widgets/flow-widget/flow-widget.component';
import { AmChartModule, shareFormsArchiveModule } from 'shareFormsArchive';
import { ContainerComponent } from './components/endUser/am-chart/components/container/container.component';
import { ContainerMainComponent } from './components/endUser/am-chart/components/containerMain/containerMain.component';
import { DonutChartMainComponent } from './components/endUser/am-chart/components/donut-chartMain/donut-chartMain.component';
import { MaximizeChartComponent } from './components/endUser/am-chart/components/maximize-chart-component/maximize-chart-component';
import { ColumnBarChartMainComponent } from './components/endUser/am-chart/components/column-bar-chartMain/column-bar-chartMain.component';
import { FormWidgetComponent } from './components/endUser/widgets/form-widget/form-widget.component';
import { ImageWidgetComponent } from './components/endUser/widgets/image-widget/image-widget.component';
import { NzCarouselModule } from 'ng-zorro-antd/carousel';
import { AddImageComponent } from './components/admin/components/addImage/addImage.component';
import { EventWidgetComponent } from './components/endUser/widgets/event-widget/event-widget.component';
@NgModule({
    imports: [
    CommonModule, IconSetComponent, NgxPermissionsModule.forChild(), NzCheckboxModule, OwlDateTimeModule, OwlNativeDateTimeModule, NgxPermissionsModule, NzTableModule, NzAvatarModule, NzCardModule, NzPopconfirmModule, NzSelectModule, ReactiveFormsModule, JalaliDatePickerComponent, CommonModulesModule, AmChartModule, FormsModule, ChatModule,
    shareFormsArchiveModule, NzCarouselModule,
],
    exports: [
        DesktopComponent,WidgetContainerComponent, FormWidgetComponent,ImageWidgetComponent, GridWidgetComponent, ChartWidgetComponent, FilterWidgetComponent,NumberWidgetComponent ,MainDashboardComponent,NumberWidgetMainComponent
    ],
    declarations: [
        ContainerComponent,EventWidgetComponent,
        ContainerMainComponent,
        DonutChartMainComponent,
        MaximizeChartComponent,
        ColumnBarChartMainComponent,
        DesktopComponent,FilterWidgetComponent, FormWidgetComponent,ImageWidgetComponent, GridWidgetComponent, ChartWidgetComponent, NumberWidgetComponent
        , PrivateFilterComponent, WidgetContainerComponent, ChartPickerComponent, ChartConfigComponent, AddFilterComponent, FilterDashboardConfigComponent,ReportWidgetComponent,FlowWidgetComponent
        //admin components  
         ,CategoriesComponent,ConnectionsComponent, SqlConnectionComponent, ReportListComponent, AddGridComponent,
        ReportRenderComponent,ResourcesComponent, SqlEditorComponent,  CronExpressionPickerComponent, ResourceListComponent, ResourceSearchComponent,ResourceHealthCheckComponent, ResourceDataListComponent,  ResourceEditQueryComponent, ChartPickerComponent, AddWidgetComponent, AddNumberComponent, AddFormComponent,AddImageComponent,AddFilterComponent,AddReportComponent, ExcelDatatypesConfirmComponent, ChartConfigComponent, FilterDashboardConfigComponent, MapWidgetComponent
        ,MainDashboardComponent,NumberWidgetMainComponent,AddFlowComponent
    ],
    providers: [
        Connections_SqlService,ReportsService,ResourcesService,IconstHttpService,FormsService,UdtService, ToGregorianPipe,RelativeTimePipe,BrowserModule
    ]
})
export class DashboardModule { }
