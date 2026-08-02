import {
  Component,
  AfterViewInit,
  OnDestroy,
  Input,
  OnChanges,
  SimpleChanges,
  Output,
  EventEmitter,
  OnInit,
} from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5xy from '@amcharts/amcharts5/xy';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import moment from 'jalali-moment';

@Component({
  selector: 'SCurve-chart',
  templateUrl: './SCurve-chart.component.html',
  standalone: false,
})
export class SCurveComponent implements OnInit, OnDestroy, OnChanges {
  @Input() config: any = null;
  title: string;
  private root!: am5.Root;
  configLevelBackGroundColor: any = '#fff';
  @Input() data: any;

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['data']?.currentValue) {
      if (this.config.isModal) {
        setTimeout(() => {
          this.renderChart();
        }, 500);
      } else {
        this.renderChart();
      } // Re-render the chart when data changes
    }
  }

  ngOnInit(): void {
    // تنظیم locale برای نمایش نام ماه‌ها به فارسی
    moment.locale('fa');
  }

  renderChart() {
    this.title = this.config.chartConfig[0].title;
    var config = JSON.parse(this.config.chartConfig[0].configJson);
    this.configLevelBackGroundColor = this.config.chartConfig[0].backGroundColor
      ? this.config.chartConfig[0].backGroundColor
      : '#FFF';

    try {
      this.root = am5.Root.new(`chartdiv-${this.config.id}`);
    } catch (error) {
      const element = document.getElementById(`chartdiv-${this.config.id}`);
      if (element) {
        element.innerHTML = '';
        if (this.root) this.root.dispose();
        this.renderChart();
      } else {
        window.setTimeout(() => this.renderChart(), 500);
      }
      return;
    }

    // تنظیم Root با DateFormatter
    this.root.dateFormatter.setAll({
      dateFormat: 'yyyy-MM-dd',
      dateFields: ['valueX'],
    });

    // بازنویسی تابع format در dateFormatter
    this.root.dateFormatter.format = function (
      date: Date,
      format: string,
    ): string {
      if (!date) return '';

      // اطمینان از تنظیم locale به فارسی
      moment.locale('fa');
      const jalaliDate = moment(date);

      switch (format) {
        case 'yyyy-MM-dd':
          return jalaliDate.format('jYYYY-jMM-jDD');
        case 'yyyy/MM/dd':
          return jalaliDate.format('jYYYY/jMM/jDD');
        case 'dd MMM yyyy':
          return jalaliDate.format('jDD jMMM jYYYY');
        case 'dd MMMM yyyy':
          return jalaliDate.format('jDD jMMMM jYYYY');
        case 'MMM yyyy':
          return jalaliDate.format('jMMM jYYYY');
        case 'yyyy':
          return jalaliDate.format('jYYYY');
        case 'MM':
          return jalaliDate.format('jMM');
        case 'dd':
          return jalaliDate.format('jDD');
        default:
          return jalaliDate.format('jYYYY/jMM/jDD');
      }
    };

    this.root.setThemes([am5themes_Animated.new(this.root)]);

    // ایجاد نمودار
    var chart = this.root.container.children.push(
      am5xy.XYChart.new(this.root, {
        panX: false,
        panY: false,
        wheelX: 'panX',
        wheelY: 'zoomX',
        layout: this.root.verticalLayout,
      }),
    );

    // ایجاد کرسر
    var cursor = chart.set(
      'cursor',
      am5xy.XYCursor.new(this.root, {
        behavior: 'zoomX',
      }),
    );
    cursor.lineY.set('visible', false);

    // ایجاد محور X
    var xAxis = chart.xAxes.push(
      am5xy.DateAxis.new(this.root, {
        baseInterval: { timeUnit: 'day', count: 1 },
        renderer: am5xy.AxisRendererX.new(this.root, {
          minorGridEnabled: true,
        }),
        tooltip: am5.Tooltip.new(this.root, {}),
        tooltipDateFormat: 'yyyy-MM-dd',
        dateFormats: {
          day: 'dd MMM yyyy',
          month: 'MMM yyyy',
          year: 'yyyy',
        },
        periodChangeDateFormats: {
          day: 'dd MMM yyyy',
          month: 'MMM yyyy',
          year: 'yyyy',
        },
      }),
    );

    xAxis.get('renderer').labels.template.setAll({
      fontFamily: 'IRANSansFaNum',
      fontSize: 12,
      fill: am5.color('#333333'),
    });

    // تنظیم تولتیپ محور X برای نمایش تاریخ شمسی با نام ماه فارسی
    xAxis.get('tooltip').label.adapters.add('text', function (text, target) {
      const dataItem = (target as any).dataItem;
      if (!dataItem) return text;

      const date = dataItem.get('date') || dataItem.get('valueX');
      if (!date) return text;

      const dateObj = date instanceof Date ? date : new Date(date);
      if (isNaN(dateObj.getTime())) return text;

      moment.locale('fa');
      return moment(dateObj).format('jDD jMMMM jYYYY');
    });

    // تنظیمات محورهای Y
    var yAxis0 = chart.yAxes.push(
      am5xy.ValueAxis.new(this.root, {
        renderer: am5xy.AxisRendererY.new(this.root, {
          pan: 'zoom',
        }),
      }),
    );

    yAxis0.get('renderer').labels.template.setAll({
      fontFamily: 'IRANSansFaNum',
    });

    var yRenderer1 = am5xy.AxisRendererY.new(this.root, {
      opposite: true,
    });
    yRenderer1.grid.template.set('forceHidden', true);

    var yAxis1 = chart.yAxes.push(
      am5xy.ValueAxis.new(this.root, {
        renderer: yRenderer1,
        syncWithAxis: yAxis0,
      }),
    );

    yAxis1.get('renderer').labels.template.setAll({
      fontFamily: 'IRANSansFaNum',
    });

    // اضافه کردن سری‌ها
    var columnSeries1 = chart.series.push(
      am5xy.ColumnSeries.new(this.root, {
        name: `${config.valueXField}`,
        xAxis: xAxis,
        yAxis: yAxis0,
        valueYField: `${config.valueXField}`,
        valueXField: `${config.categoryField}`,
        clustered: false,
        tooltip: am5.Tooltip.new(this.root, {
          pointerOrientation: 'horizontal',
          labelText: '{name}: {valueY}',
        }),
      }),
    );

    columnSeries1.columns.template.setAll({
      width: am5.percent(60),
      fill: am5.color(0xff0000),
      fillOpacity: 0.5,
      strokeOpacity: 0,
    });

    columnSeries1.columns.template.set('width', am5.percent(250));
    columnSeries1.data.processor = am5.DataProcessor.new(this.root, {
      dateFields: [`${config.categoryField}`],
      dateFormat: 'yyyy-MM-dd',
    });

    var columnSeries0 = chart.series.push(
      am5xy.ColumnSeries.new(this.root, {
        name: `${config.valueZField}`,
        xAxis: xAxis,
        yAxis: yAxis0,
        valueYField: `${config.valueZField}`,
        valueXField: `${config.categoryField}`,
        clustered: false,
        tooltip: am5.Tooltip.new(this.root, {
          pointerOrientation: 'horizontal',
          labelText: '{name}: {valueY}',
        }),
      }),
    );

    columnSeries0.columns.template.set('width', am5.percent(100));

    var series0 = chart.series.push(
      am5xy.SmoothedXLineSeries.new(this.root, {
        name: `${config.valueYField}`,
        xAxis: xAxis,
        yAxis: yAxis1,
        valueYField: `${config.valueYField}`,
        valueXField: `${config.categoryField}`,
        tooltip: am5.Tooltip.new(this.root, {
          pointerOrientation: 'horizontal',
          labelText: '{name}: {valueY}',
        }),
      }),
    );

    series0.strokes.template.setAll({
      strokeWidth: 2,
    });

    series0.bullets.push(() => {
      return am5.Bullet.new(this.root, {
        sprite: am5.Circle.new(this.root, {
          stroke: series0.get('fill'),
          strokeWidth: 2,
          fill: this.root.interfaceColors.get('background'),
          radius: 5,
        }),
      });
    });

    var series1 = chart.series.push(
      am5xy.SmoothedXLineSeries.new(this.root, {
        name: `${config.valueField}`,
        xAxis: xAxis,
        yAxis: yAxis1,
        valueYField: `${config.valueField}`,
        valueXField: `${config.categoryField}`,
      }),
    );

    series1.strokes.template.setAll({
      strokeWidth: 2,
      strokeDasharray: [2, 2],
    });

    var tooltip1 = series1.set(
      'tooltip',
      am5.Tooltip.new(this.root, {
        pointerOrientation: 'horizontal',
      }),
    );
    tooltip1.label.set('text', '{name}: {valueY}');

    series1.bullets.push(() => {
      return am5.Bullet.new(this.root, {
        sprite: am5.Circle.new(this.root, {
          stroke: series1.get('fill'),
          strokeWidth: 2,
          fill: this.root.interfaceColors.get('background'),
          radius: 5,
        }),
      });
    });

    // Add scrollbar
    var scrollbar = chart.set(
      'scrollbarX',
      am5xy.XYChartScrollbar.new(this.root, {
        orientation: 'horizontal',
        height: 60,
      }),
    );

    var sbDateAxis = scrollbar.chart.xAxes.push(
      am5xy.DateAxis.new(this.root, {
        baseInterval: {
          timeUnit: 'day',
          count: 1,
        },
        renderer: am5xy.AxisRendererX.new(this.root, {}),
        dateFormats: {
          day: 'dd MMM',
          month: 'MMM yyyy',
          year: 'yyyy',
        },
      }),
    );

    // تنظیم تولتیپ اسکرولبار برای نمایش تاریخ شمسی با نام ماه فارسی
    // تنظیم تولتیپ اسکرولبار برای نمایش تاریخ شمسی با نام ماه فارسی
    xAxis.get('tooltip').label.adapters.add('text', function (text, target) {
      const dataItem = (target as any).dataItem;
      if (!dataItem) return text;

      const date = dataItem.get('date') || dataItem.get('valueX');
      if (!date) return text;

      const dateObj = date instanceof Date ? date : new Date(date);
      if (isNaN(dateObj.getTime())) return text;

      moment.locale('fa');
      return moment(dateObj).format('jDD jMMMM jYYYY');
    });

    var sbValueAxis0 = scrollbar.chart.yAxes.push(
      am5xy.ValueAxis.new(this.root, {
        renderer: am5xy.AxisRendererY.new(this.root, {}),
      }),
    );

    var sbValueAxis1 = scrollbar.chart.yAxes.push(
      am5xy.ValueAxis.new(this.root, {
        renderer: am5xy.AxisRendererY.new(this.root, {}),
      }),
    );

    var sbSeries0 = scrollbar.chart.series.push(
      am5xy.ColumnSeries.new(this.root, {
        valueYField: `${config.valueZField}`,
        valueXField: `${config.categoryField}`,
        xAxis: sbDateAxis,
        yAxis: sbValueAxis0,
      }),
    );

    sbSeries0.columns.template.setAll({ fillOpacity: 0.5, strokeOpacity: 0 });

    var sbSeries1 = scrollbar.chart.series.push(
      am5xy.LineSeries.new(this.root, {
        valueYField: `${config.valueXField}`,
        valueXField: `${config.categoryField}`,
        xAxis: sbDateAxis,
        yAxis: sbValueAxis1,
      }),
    );

    var legend = chart.children.push(
      am5.Legend.new(this.root, {
        x: am5.p50,
        centerX: am5.p50,
      }),
    );

    legend.valueLabels.template.setAll({
      fontFamily: 'IRANSansFaNum',
      fontSize: 16,
      fill: am5.color('#000000'),
    });

    legend.data.setAll(chart.series.values);

    // تنظیم داده‌ها
    columnSeries1.data.setAll(this.data);
    columnSeries0.data.setAll(this.data);
    series0.data.setAll(this.data);
    series1.data.setAll(this.data);
    sbSeries0.data.setAll(this.data);
    sbSeries1.data.setAll(this.data);

    // انیمیشن
    series0.appear(1000);
    series1.appear(1000);
    chart.appear(1000, 100);
  }

  ngOnDestroy(): void {
    if (this.root) {
      this.root.dispose();
    }
  }
}
