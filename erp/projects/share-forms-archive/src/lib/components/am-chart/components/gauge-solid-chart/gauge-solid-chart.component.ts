import {
  Component,
  AfterViewInit,
  OnDestroy,
  Input,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5xy from '@amcharts/amcharts5/xy';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import * as am5radar from '@amcharts/amcharts5/radar';
import { ArraysService } from 'common-services';

@Component({
  selector: 'gauge-solid-chart',
  templateUrl: './gauge-solid-chart.component.html',
  standalone:false
})
export class GuageSolidChartComponent
  implements AfterViewInit, OnDestroy, OnChanges {
  @Input() config: any = null;

  @Input() data: any;

  private root!: am5.Root;
configLevelBackGroundColor:any='#fff';

  constructor(private _arrays: ArraysService) { }

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['data']?.currentValue) {
      if (this.config.isModal)
        setTimeout(() => {
          this.renderChart();
        }, 500);
      else this.renderChart();
    }
  }

  ngAfterViewInit(): void { }

  ngOnDestroy(): void {
    if (this.root) {
      this.root.dispose();
    }
  }

  renderChart() {
    //  
    try {
      this.root = am5.Root.new(`chartdiv-${this.config.id}`);
    } catch (error) {
      document.getElementById(`chartdiv-${this.config.id}`).innerHTML = '';
      this.root.dispose();
      this.renderChart();
      return;
    }    
    this.root._logo.dispose();
    this.root.setThemes([am5themes_Animated.new(this.root)]);
  
    let chart = this.root.container.children.push(
      am5radar.RadarChart.new(this.root, {
        panX: false,
        panY: false,
        wheelX: 'panX',
        wheelY: 'zoomX',
        innerRadius: am5.percent(20),
        startAngle: -90,
        endAngle: 180,
        
      })
    );

    let config = JSON.parse(this.config.chartConfig.find(c => c.id == this.config.chartConfigId).configJson);
      this.configLevelBackGroundColor=this.config.chartConfig[0].backGroundColor?this.config.chartConfig[0].backGroundColor:'#FFF';

    // this.data = this.data.map((item) => {
    //   try {
    //     item.ColumnSettings = JSON.parse(item.ColumnSettings);
    //     item.ColumnSettings.fill = chart
    //       .get('colors')
    //       .getIndex(item.ColumnSettings.fill);
    //     return item;
    //   } catch {}
    // });

    // Add cursor
    // https://www.amcharts.com/docs/v5/charts/radar-chart/#Cursor
    let cursor = chart.set(
      'cursor',
      am5radar.RadarCursor.new(this.root, {
        behavior: 'zoomX',
        
      })
    );

    cursor.lineY.set('visible', false);

    // Create axes and their renderers
    // https://www.amcharts.com/docs/v5/charts/radar-chart/#Adding_axes
    let xRenderer = am5radar.AxisRendererCircular.new(this.root, {
      //minGridDistance: 50
    });

    xRenderer.labels.template.setAll({
      radius: 10,
      fontFamily: 'IRANSansFaNum',
    });

    xRenderer.grid.template.setAll({
      forceHidden: true,
      
    });
    //   
    let xAxis = chart.xAxes.push(
      am5xy.ValueAxis.new(this.root, {
        renderer: xRenderer,
        min: 0,
        max: this._arrays.getMaxValue(this.data, config.valueXField),
        strictMinMax: true,
        numberFormat: "#.##",
        tooltip: am5.Tooltip.new(this.root, {}),
      })
    );
xAxis.get('tooltip')?.label.template.setAll({
  fontFamily: 'IRANSansFaNum',
  fontSize: 12
});

    let yRenderer = am5radar.AxisRendererRadial.new(this.root, {
      minGridDistance: 20,
    });

    yRenderer.labels.template.setAll({
      centerX: am5.p100,
      fontWeight: '500',
      fontSize: 18,
      fontFamily: 'IRANSansFaNum' 

      // templateField: config.templateField,
    });

    yRenderer.grid.template.setAll({
      forceHidden: true,
    });

    let yAxis = chart.yAxes.push(
      am5xy.CategoryAxis.new(this.root, {
        categoryField: config.categoryField,
        renderer: yRenderer,
        
      })
    );

    yAxis.data.setAll(this.data);

    // Create series
    // https://www.amcharts.com/docs/v5/charts/radar-chart/#Adding_series
    let series1 = chart.series.push(
      am5radar.RadarColumnSeries.new(this.root, {
        xAxis: xAxis,
        yAxis: yAxis,
        clustered: false,
        valueXField: config.valueXField,
        categoryYField: config.categoryField,
        fill: this.root.interfaceColors.get('alternativeBackground'),
      })
    );

    series1.columns.template.setAll({
      width: am5.p100,
      fillOpacity: 0.08,
      strokeOpacity: 0,
      cornerRadius: 20,
      
    });

    series1.data.setAll(this.data);

    let series2 = chart.series.push(
      am5radar.RadarColumnSeries.new(this.root, {
        xAxis: xAxis,
        yAxis: yAxis,
        clustered: false,
        valueXField: config.valueField,
        categoryYField: config.categoryField,
        
      })
    );

    series2.columns.template.setAll({
      width: am5.p100,
      strokeOpacity: 0,
      tooltipText: `{${config.valueField}}: {${config.valueXField}}`,
      cornerRadius: 20,
      
      // templateField: config.templateField,
    });

    series2.data.setAll(this.data);

    // Animate chart and series in
    // https://www.amcharts.com/docs/v5/concepts/animations/#Initial_animation
    series1.appear(1000);
    series2.appear(1000);
    chart.appear(1000, 100);
  }
}
