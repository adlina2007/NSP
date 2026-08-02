import {
  Component,
  AfterViewInit,
  OnDestroy,
  Input,
  OnChanges,
  SimpleChanges,
  EventEmitter,
  Output,
} from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import * as am5xy from '@amcharts/amcharts5/xy';
import { ArraysService } from 'common-services';
import { NumberAbbreviationPipe } from 'common-modules';

@Component({
  selector: 'line-graph-chart',
  templateUrl: './line-graph-chart.component.html',
  standalone: false,
})
export class LineGraphChartComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null;
  @Input() data: any;
  @Output() dataItemClick = new EventEmitter<any>();
  @Output() openCategurieByChart = new EventEmitter<any>();

  title: any;
  private root!: am5.Root;
  configLevelBackGroundColor: any = '#fff';

  constructor(
    private _arrays: ArraysService,
    private _numberAbbreviationPipe: NumberAbbreviationPipe,
  ) {}

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['data']?.currentValue) {
      if (this.config.isModal) {
        setTimeout(() => {
          this.renderChart();
        }, 500);
      } else this.renderChart();
    }
  }

  ngAfterViewInit(): void {}
  getSubCategory(data, subCategorieId, subFilterId) {
    var model = {
      key: subCategorieId,
      subFilterId: subFilterId,
      value: data,
    };

    var route =
      '/dashboard/openCategurie*' +
      this.config.title +
      '/' +
      this.config.title +
      '/θ' +
      JSON.stringify(model);
    this.openCategurieByChart.emit(route);
  }

  ngOnDestroy(): void {
    if (this.root) {
      this.root.dispose();
    }
  }

  sortByJalaliDate(array, dateFieldName) {
    const persianMonths = {
      فروردین: 1,
      اردیبهشت: 2,
      خرداد: 3,
      تیر: 4,
      مرداد: 5,
      شهریور: 6,
      مهر: 7,
      آبان: 8,
      آذر: 9,
      دی: 10,
      بهمن: 11,
      اسفند: 12,
    };
    try {
      return array.slice().sort((a, b) => {
        const [jyA, jmA_raw, jdA] = a[dateFieldName].split('/');
        const [jyB, jmB_raw, jdB] = b[dateFieldName].split('/');
        const jmA = isNaN(jmA_raw)
          ? persianMonths[jmA_raw.trim()]
          : Number(jmA_raw);
        const jmB = isNaN(jmB_raw)
          ? persianMonths[jmB_raw.trim()]
          : Number(jmB_raw);
        const numA = Number(jyA) * 10000 + jmA * 100 + Number(jdA);
        const numB = Number(jyB) * 10000 + jmB * 100 + Number(jdB);
        return numA - numB;
      });
    } catch {
      return array;
    }
  }

  renderChart() {
    let level = this.config.chartConfig.find(
      (c) => c.id == this.config.chartConfigId,
    ).configLevel;
    this.title = this.config.chartConfig[level].title;
    let config = JSON.parse(
      this.config.chartConfig.find((c) => c.id == this.config.chartConfigId)
        .configJson,
    );
    this.configLevelBackGroundColor = this.config.chartConfig[level]
      .backGroundColor
      ? this.config.chartConfig[level].backGroundColor
      : '#FFF';

       
      if(config.sortField==null){
        this.data = this.sortByJalaliDate(this.data, config.valueXField);
      }
      

    // Clean up existing chart
    if (this.root) {
      this.root.dispose();
    }

    // Create new root
    try {
      this.root = am5.Root.new(`chartdiv-${this.config.id}`);
    } catch (error) {
      document.getElementById(`chartdiv-${this.config.id}`).innerHTML = '';
      this.root = am5.Root.new(`chartdiv-${this.config.id}`);
    }

    this.root._logo?.dispose();
    this.root.setThemes([am5themes_Animated.new(this.root)]);

    // Create chart
    var chart = this.root.container.children.push(
      am5xy.XYChart.new(this.root, {
        panX: true,
        panY: true,
        paddingTop: 50,
        wheelX: 'panX',
        wheelY: 'zoomX',
        layout: this.root.verticalLayout,
      }),
    );

    // Create X axis
    var xAxis = chart.xAxes.push(
      am5xy.CategoryAxis.new(this.root, {
        maxDeviation: 0.5,
        categoryField: config.valueXField,
        renderer: am5xy.AxisRendererX.new(this.root, {
          minGridDistance: 50,
        }),
      }),
    );

    // Create Y axis
    var yAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(this.root, {
        maxDeviation: 0.5,
        renderer: am5xy.AxisRendererY.new(this.root, {}),
      }),
    );
    yAxis.set('extraMax', 0.15);
    // Configure axis labels
    xAxis.get('renderer').labels.template.setAll({
      fill: am5.color('#444444'),
      rotation: -90,
      centerY: am5.p50,
      centerX: am5.p100,
      fontSize: 14,
      fontFamily: 'IRANSansFaNum',
    });

    yAxis.get('renderer').labels.template.setAll({
      fill: am5.color('#444444'),
      fontSize: 14,
      fontFamily: 'IRANSansFaNum',
    });

    // Number shorthand formatting for Y axis
    if (config.numberShorthand) {
      yAxis
        .get('renderer')
        .labels.template.adapters.add('text', (text, target) => {
          const dataItem = target.dataItem as any;
          if (dataItem) {
            const value = dataItem.get('value');
            return this._numberAbbreviationPipe.transform(value);
          }
          return text;
        });
    }

    // Create line series with FIXED area fill (static configuration)
    var series = chart.series.push(
      am5xy.LineSeries.new(this.root, {
        name: this.config.chartConfig[0].title,
        xAxis: xAxis,
        yAxis: yAxis,
        valueYField: config.valueYField,
        categoryXField: config.valueXField,
        // رنگ خط - ثابت
        stroke: am5.color('#0066FF'),

        // تنظیمات fill برای رنگ زیر خط - ثابت
        fill: am5.color('#0066FF'),
        tooltip: am5.Tooltip.new(this.root, {
          labelText: '{valueY}',
        }),
      }),
    );

    // تنظیمات ثابت برای fill (رنگ زیر خط)
    series.fills.template.setAll({
      fillOpacity: 0.3, // شفافیت رنگ زیر خط
      visible: true,
      fill: am5.color('#0066FF'), // رنگ ثابت برای زیر خط
    });

    // Add bullets (data points) - ثابت
    series.bullets.push(() => {
      let circle = am5.Circle.new(this.root, {
        radius: 2,
        fill: am5.color('#FFFFFF'), // رنگ سفید ثابت
        stroke: am5.color('#0066FF'), // حاشیه آبی ثابت
        strokeWidth: 2,
      });

      circle.events.on('click', (e) => {
        let selectedData = e.target.dataItem.dataContext;
        if (this.config.chartConfig[level].subCategorieId) {
          const jsonConfig = JSON.parse(
            this.config.chartConfig[level].configJson,
          );
          const fieldName = jsonConfig.categoryField
            ? jsonConfig.categoryField
            : jsonConfig.valueXField
              ? jsonConfig.valueXField
              : jsonConfig.valueField;
          this.getSubCategory(
            selectedData[fieldName],
            this.config.chartConfig[level].subCategorieId,
            this.config.chartConfig[level].subFilterId,
          );
        }
        this.dataItemClick.emit({
          widget: this.config,
          selectedData: selectedData,
          config: config,
        });
      });

      let bullet = am5.Bullet.new(this.root, {
        locationX: 0.5,
        sprite: circle,
      });

      return bullet;
    });

    // Add data labels above points - ثابت
    if (config.showDetail) {
      series.bullets.push(() => {
        const label = am5.Label.new(this.root, {
          text: '{valueY}',
          centerY: am5.p100,
          centerX: am5.p50,
          populateText: true,
          fontSize: '1rem',
          fontFamily: 'IRANSansFaNum',
          fontWeight: 'bolder',
          fill: am5.color('#333333'), // رنگ مشکی ثابت
          dy: -15, // Offset above the point
        });

        if (config.numberShorthand) {
          label.adapters.add('text', (text, target) => {
            const dataItem = target.dataItem as any;
            if (dataItem) {
              const value = dataItem.get('valueY');
              return this._numberAbbreviationPipe.transform(value);
            }
            return text;
          });
        }

        return am5.Bullet.new(this.root, {
          locationY: 1.0,
          sprite: label,
        });
      });
    }

    // Add cursor - ثابت
    var cursor = chart.set(
      'cursor',
      am5xy.XYCursor.new(this.root, {
        behavior: 'none',
      }),
    );

    // Add scrollbar if needed
    if (config.showScrollbar !== false) {
      var scrollbarX = chart.set(
        'scrollbarX',
        am5.Scrollbar.new(this.root, {
          orientation: config.orientation || 'horizontal',
        }),
      );
    }

    // Set data
    xAxis.data.setAll(this.data);
    series.data.setAll(this.data);

    // Add legend - ثابت
    let legend = chart.children.push(
      am5.Legend.new(this.root, {
        centerX: am5.p50,
        x: am5.p50,
      }),
    );
    legend.data.push(series);

    // Animate
    series.appear(1000, 100);
    chart.appear(1000, 100);
  }
}
