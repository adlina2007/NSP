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
import { ArraysService } from 'common-services';

@Component({
  selector: 'gantt-chart',
  templateUrl: './gantt-chart.component.html',
  standalone:false
})
export class GanttChartComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null;

  @Input() data: any;
configLevelBackGroundColor:any='#fff';

  private root!: am5.Root;

  constructor(private _arrays: ArraysService) {}

  async ngOnChanges(changes: SimpleChanges) {
    //  
    if (changes['data']?.currentValue) {
       if (this.config.isModal)
        setTimeout(() => {
          this.renderChart();
        }, 500);
      else this.renderChart();
    }
  }

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    if (this.root) {
      this.root.dispose();
    }
  }

  renderChart() {
    this.root = am5.Root.new(`chartdiv-${this.config.id}`);
    this.root._logo.dispose();
    this.root.setThemes([am5themes_Animated.new(this.root)]);
  
    let config = JSON.parse(this.config.chartConfig.find(c => c.id == this.config.chartConfigId).configJson);
      this.configLevelBackGroundColor=this.config.chartConfig[0].backGroundColor?this.config.chartConfig[0].backGroundColor:'#FFF';

    this.root.dateFormatter.setAll({
      dateFormat: 'yyyy-MM-dd',
      dateFields: ['valueX', 'openValueX'],
    });

    // Set themes
    // https://www.amcharts.com/docs/v5/concepts/themes/
    this.root.setThemes([am5themes_Animated.new(this.root)]);

    // Create chart
    // https://www.amcharts.com/docs/v5/charts/xy-chart/
    let chart = this.root.container.children.push(
      am5xy.XYChart.new(this.root, {
        panX: false,
        panY: false,
        wheelX: 'panX',
        wheelY: 'zoomX',
        paddingLeft: 0,
        layout: this.root.verticalLayout,
      })
    );

    // Add legend
    // https://www.amcharts.com/docs/v5/charts/xy-chart/legend-xy-series/
    let legend = chart.children.push(
      am5.Legend.new(this.root, {
        centerX: am5.p50,
        x: am5.p50,
      })
    );
    console.log(new Date(2016, 0, 12).getTime());

    let colors = chart.get('colors');

    // Data
    let data = [
        {
          Category: 'Module #1',
          StartDateTick: new Date(2016, 0, 1).getTime(),
          EndDateTick: new Date(2016, 0, 14).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(0), 0),
          },
          TaskValue: 'Gathering requirements',
        },
        {
          Category: 'Module #1',
          StartDateTick: new Date(2016, 0, 16).getTime(),
          EndDateTick: new Date(2016, 0, 27).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(0), 0.4),
          },
          TaskValue: 'Producing specifications',
        },
        {
          Category: 'Module #1',
          StartDateTick: new Date(2016, 1, 5).getTime(),
          EndDateTick: new Date(2016, 3, 18).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(0), 0.8),
          },
          TaskValue: 'Development',
        },
        {
          Category: 'Module #1',
          StartDateTick: new Date(2016, 3, 18).getTime(),
          EndDateTick: new Date(2016, 5, 1).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(0), 1.2),
          },
          TaskValue: 'Testing and QA',
        },
        {
          Category: 'Module #2',
          StartDateTick: new Date(2016, 0, 8).getTime(),
          EndDateTick: new Date(2016, 0, 10).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(2), 0),
          },
          TaskValue: 'Gathering requirements',
        },
        {
          Category: 'Module #2',
          StartDateTick: new Date(2016, 0, 12).getTime(),
          EndDateTick: new Date(2016, 0, 15).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(2), 0.4),
          },
          TaskValue: 'Producing specifications',
        },
        {
          Category: 'Module #2',
          StartDateTick: new Date(2016, 0, 16).getTime(),
          EndDateTick: new Date(2016, 1, 5).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(2), 0.8),
          },
          TaskValue: 'Development',
        },
        {
          Category: 'Module #2',
          StartDateTick: new Date(2016, 1, 10).getTime(),
          EndDateTick: new Date(2016, 1, 18).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(2), 1.2),
          },
          TaskValue: 'Testing and QA',
        },
        {
          Category: 'Module #3',
          StartDateTick: new Date(2016, 0, 2).getTime(),
          EndDateTick: new Date(2016, 0, 8).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(4), 0),
          },
          TaskValue: 'Gathering requirements',
        },
        {
          Category: 'Module #3',
          StartDateTick: new Date(2016, 0, 8).getTime(),
          EndDateTick: new Date(2016, 0, 16).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(4), 0.4),
          },
          TaskValue: 'Producing specifications',
        },
        {
          Category: 'Module #3',
          StartDateTick: new Date(2016, 0, 19).getTime(),
          EndDateTick: new Date(2016, 2, 1).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(4), 0.8),
          },
          TaskValue: 'Development',
        },
        {
          Category: 'Module #3',
          StartDateTick: new Date(2016, 2, 12).getTime(),
          EndDateTick: new Date(2016, 3, 5).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(4), 1.2),
          },
          TaskValue: 'Testing and QA',
        },
        {
          Category: 'Module #4',
          StartDateTick: new Date(2016, 0, 1).getTime(),
          EndDateTick: new Date(2016, 0, 19).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(6), 0),
          },
          TaskValue: 'Gathering requirements',
        },
        {
          Category: 'Module #4',
          StartDateTick: new Date(2016, 0, 19).getTime(),
          EndDateTick: new Date(2016, 1, 3).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(6), 0.4),
          },
          TaskValue: 'Producing specifications',
        },
        {
          Category: 'Module #4',
          StartDateTick: new Date(2016, 2, 20).getTime(),
          EndDateTick: new Date(2016, 3, 25).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(6), 0.8),
          },
          TaskValue: 'Development',
        },
        {
          Category: 'Module #4',
          StartDateTick: new Date(2016, 3, 27).getTime(),
          EndDateTick: new Date(2016, 4, 15).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(6), 1.2),
          },
          TaskValue: 'Testing and QA',
        },
        {
          Category: 'Module #5',
          StartDateTick: new Date(2016, 0, 1).getTime(),
          EndDateTick: new Date(2016, 0, 12).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(8), 0),
          },
          TaskValue: 'Gathering requirements',
        },
        {
          Category: 'Module #5',
          StartDateTick: new Date(2016, 0, 12).getTime(),
          EndDateTick: new Date(2016, 0, 19).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(8), 0.4),
          },
          TaskValue: 'Producing specifications',
        },
        {
          Category: 'Module #5',
          StartDateTick: new Date(2016, 0, 19).getTime(),
          EndDateTick: new Date(2016, 2, 1).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(8), 0.8),
          },
          TaskValue: 'Development',
        },
        {
          Category: 'Module #5',
          StartDateTick: new Date(2016, 2, 8).getTime(),
          EndDateTick: new Date(2016, 2, 30).getTime(),
          columnSettings: {
            fill: am5.Color.brighten(colors.getIndex(8), 1.2),
          },
          TaskValue: 'Testing and QA',
        },
      ];

    // Create axes
    // https://www.amcharts.com/docs/v5/charts/xy-chart/axes/

    let yRenderer = am5xy.AxisRendererY.new(this.root, {
      minorGridEnabled: true,
    });
    yRenderer.grid.template.set('location', 1);

    let yAxis = chart.yAxes.push(
      am5xy.CategoryAxis.new(this.root, {
        categoryField: config.categoryField,
        //categoryField: "category",
        renderer: yRenderer,
        tooltip: am5.Tooltip.new(this.root, {}),
      })
    );

    let groupedObject = this._arrays.groupBy(this.data, config.categoryField);
    //let groupedObject = this._arrays.groupBy(data, "Category");
    let groupedData = [];
    for (const key in groupedObject) {
      let item = {};
      item[config.categoryField] = key;
      //item["category"] = key;
      groupedData.push(item);
    }
    //  

    yAxis.data.setAll(groupedData);

    let xAxis = chart.xAxes.push(
      am5xy.DateAxis.new(this.root, {
        baseInterval: { timeUnit: 'minute', count: 1 },
        renderer: am5xy.AxisRendererX.new(this.root, {
          strokeOpacity: 0.1,
          minorGridEnabled: true,
          minGridDistance: 80,
        }),
      })
    );

    // Add series
    // https://www.amcharts.com/docs/v5/charts/xy-chart/series/
    let series = chart.series.push(
      am5xy.ColumnSeries.new(this.root, {
        xAxis: xAxis,
        yAxis: yAxis,

        openValueXField: config.valueField,
        valueXField: config.value2Field,
        categoryYField: config.categoryField,
        //openValueXField: 'start',
        //valueXField: 'end',
        //categoryYField: 'category',

        sequencedInterpolation: true,
      })
    );
    //  

    series.columns.template.setAll({
      //templateField: 'columnSettings',
      strokeOpacity: 0,
      tooltipText: '{task}:\n[bold]{openValueX}[/] - [bold]{valueX}[/]',
    });

    series.columns.template.adapters.add('fill', (_fill, target) => {
      if (target.dataItem.dataContext['Color']) {
        return am5.color(target.dataItem.dataContext['Color']);
      } else if (config.color) {
        return am5.color(config.color);
      } else {
        return _fill;
      }
    });
    
    series.data.setAll(this.data);

    // Add scrollbars
    chart.set(
      'scrollbarX',
      am5.Scrollbar.new(this.root, { orientation: 'horizontal' })
    );

    // Make stuff animate on load
    // https://www.amcharts.com/docs/v5/concepts/animations/
    series.appear();
    chart.appear(1000, 100);
  }
}
