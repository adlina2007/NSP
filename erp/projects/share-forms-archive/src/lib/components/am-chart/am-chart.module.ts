import { NgModule } from '@angular/core';
import { ColumnBarChartComponent } from './components/column-bar-chart/column-bar-chart.component';
import { CommonModule } from '@angular/common';
import { VerticalChartComponent } from './components/vertical-chart-component/vertical-chart-component';
import { GanttChartComponent } from './components/gantt-chart/gantt-chart.component';
import { PieChartComponent } from './components/pie-chart/pie-chart.component';
import { GaugeWithBandsComponent } from './components/gauge-with-bands-chart/gauge-with-bands-chart.component';
import { GuageSolidChartComponent } from './components/gauge-solid-chart/gauge-solid-chart.component';
import { DonutChartComponent } from './components/donut-chart/donut-chart.component';
import { LineGraphChartComponent } from './components/line-graph-chart/line-graph-chart.component';
import { SimpleTreemapChartComponent } from './components/simple-treemap-chart/simple-treemap-chart.component';
import { FunnelChartComponent } from './components/funnel-chart/funnel-chart.component';
import { BaseService,ArraysService } from 'common-services';
import { GaugeWithTwoAxesChartComponent } from './components/gauge-with-two-axes-chart/gauge-with-two-axes-chart.component';
import { BubbleChartComponent } from './components/bubble-chart/bubble-chart.component';
import { MapChartComponent } from './components/map-chart/map-chart.component';
import { IconSetComponent, ToGregorianPipe } from 'common-modules';
import{SCurveComponent} from './components/SCurve-chart/SCurve-chart.component';
import { NgxPermissionsModule } from 'ngx-permissions';
import { ClusteredColumnChart } from './components/clustered-column-chart/clustered-column-chart.component';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzCardModule } from 'ng-zorro-antd/card';
import { ReactiveFormsModule } from '@angular/forms';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { FormChartComponent } from './components/FormChart/FormChart.component';
import { WidgetHttpService } from '../../services/widgets.http.service';
import { MicroChartsSparklinesComponent } from './components/micro-charts-sparklines/micro-charts-sparklines.component';

@NgModule({
  imports: [CommonModule, NgxPermissionsModule.forChild()
    ,IconSetComponent,NzPopconfirmModule,NzCardModule,ReactiveFormsModule,NzToolTipModule,NzDropDownModule
  ],
  exports: [FormChartComponent,  ColumnBarChartComponent,MicroChartsSparklinesComponent ,   VerticalChartComponent,    ClusteredColumnChart,    GanttChartComponent, PieChartComponent,    GaugeWithBandsComponent,    GuageSolidChartComponent,    DonutChartComponent,   LineGraphChartComponent,
    SimpleTreemapChartComponent,    FunnelChartComponent,    GaugeWithTwoAxesChartComponent, BubbleChartComponent,    MapChartComponent,    SCurveComponent],
  declarations: [
    FormChartComponent,  ColumnBarChartComponent,MicroChartsSparklinesComponent,    VerticalChartComponent,    ClusteredColumnChart,    GanttChartComponent, PieChartComponent,    GaugeWithBandsComponent,    GuageSolidChartComponent,    DonutChartComponent,   LineGraphChartComponent,
    SimpleTreemapChartComponent,    FunnelChartComponent,    GaugeWithTwoAxesChartComponent, BubbleChartComponent,    MapChartComponent,    SCurveComponent
  ],
  providers: [BaseService, WidgetHttpService, ArraysService,ToGregorianPipe],
})
export class AmChartModule { }

