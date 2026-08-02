import {
  Component,
  AfterViewInit,
  OnDestroy,
  Input,
  OnChanges,
  SimpleChanges,
  Output,
  EventEmitter,
} from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5xy from '@amcharts/amcharts5/xy';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import { NumberAbbreviationPipe } from 'common-modules';

@Component({
  selector: 'vertical-chart',
  templateUrl: './vertical-chart-component.html',
  standalone: false,
})
export class VerticalChartComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null;
  @Output() dataItemClick = new EventEmitter<any>();
  @Input() data: any;
  @Output() openCategurieByChart = new EventEmitter<any>();

  private root!: am5.Root;
  title: any;
  caption: string = '';
  configLevelBackGroundColor: any = '#fff';

  constructor(private _numberAbbreviationPipe: NumberAbbreviationPipe) {}
  async ngOnChanges(changes: SimpleChanges) {
    if (changes['data']?.currentValue) {
      // let x = await this.getWidgetData();
      // this.data = JSON.parse(x);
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
  renderChart() {
    let config = JSON.parse(
      this.config.chartConfig.find((c) => c.id == this.config.chartConfigId)
        .configJson,
    );

    let level = this.config.chartConfig.find(
      (c) => c.id == this.config.chartConfigId,
    ).configLevel;
    this.title = this.config.chartConfig[level].title;
    this.configLevelBackGroundColor = this.config.chartConfig[level]
      .backGroundColor
      ? this.config.chartConfig[level].backGroundColor
      : '#FFF';
    try {
      this.root = am5.Root.new(`chartdiv-${this.config.id}`);
    } catch (error) {
      document.getElementById(`chartdiv-${this.config.id}`).innerHTML = '';
      this.root.dispose();
      this.renderChart();
      return;
    }
    this.root._logo.dispose();

    let myTheme = am5.Theme.new(this.root);
    myTheme.rule('Grid', ['base']).setAll({
      strokeOpacity: 0.1,
      shadowColor: config.color,
    });

    // Set themes
    // https://www.amcharts.com/docs/v5/concepts/themes/
    this.root.setThemes([am5themes_Animated.new(this.root), myTheme]);

    // Create chart
    // https://www.amcharts.com/docs/v5/charts/xy-chart/
    let chart = this.root.container.children.push(
      am5xy.XYChart.new(this.root, {
        panX: false,
        panY: false,
        wheelX: 'none',
        wheelY: 'none',
        paddingLeft: 0,
      }),
    );

    // Create axes
    // https://www.amcharts.com/docs/v5/charts/xy-chart/axes/
    let yRenderer = am5xy.AxisRendererY.new(this.root, {
      minGridDistance: 1, // تنظیم فاصله‌ی کمینه‌ی خطوط گرید
      minorGridEnabled: true,
    });
    yRenderer.grid.template.set('location', 1);

    let yAxis = chart.yAxes.push(
      am5xy.CategoryAxis.new(this.root, {
        maxDeviation: 0,
        categoryField: config.categoryField,
        renderer: yRenderer,
      }),
    );

    let xAxis = chart.xAxes.push(
      am5xy.ValueAxis.new(this.root, {
        maxDeviation: 0,
        min: 0,
        renderer: am5xy.AxisRendererX.new(this.root, {
          visible: true,
          strokeOpacity: 0.1,
          minGridDistance: 80,
        }),
      }),
    );
    xAxis.get('renderer').labels.template.setAll({
      fill: am5.color('#000000'),
      fontSize: '0.86rem',
      fontFamily: 'IRANSansFaNum',
    });
    yAxis.get('renderer').labels.template.setAll({
      fill: am5.color('#000000'),
      fontSize: '0.86rem',
      fontFamily: 'IRANSansFaNum',
    });

    // Create series
    // https://www.amcharts.com/docs/v5/charts/xy-chart/series/
    let series = chart.series.push(
      am5xy.ColumnSeries.new(this.root, {
        name: 'Series 1',
        xAxis: xAxis,
        yAxis: yAxis,
        valueXField: config.valueField,
        sequencedInterpolation: true,
        categoryYField: config.categoryField,
        tooltip: am5.Tooltip.new(this.root, {
          labelText: '{valueX}',
        }),
      }),
    );

    let columnTemplate = series.columns.template;

    columnTemplate.setAll({
      draggable: true,
      cursorOverStyle: 'pointer',
      tooltipText: '{valueX}',
      cornerRadiusBR: 10,
      cornerRadiusTR: 10,
      strokeOpacity: 0,
    });

    columnTemplate.adapters.add('fill', (_fill, target) => {
      if (target.dataItem.dataContext['Color']) {
        return am5.color(target.dataItem.dataContext['Color']);
      } else if (config.color) {
        return am5.color(config.color);
      } else {
        return _fill;
      }
    });

    columnTemplate.events.on('dragstop', () => {
      sortCategoryAxis();
    });

    function getSeriesItem(category) {
      for (var i = 0; i < series.dataItems.length; i++) {
        let dataItem = series.dataItems[i];
        if (dataItem.get('categoryY') == category) {
          return dataItem;
        }
      }
      return null;
    }

    function sortCategoryAxis() {
      series.dataItems.sort(function (x, y) {
        return y.get('graphics').y() - x.get('graphics').y();
      });

      let easing = am5.ease.out(am5.ease.cubic);

      am5.array.each(yAxis.dataItems, function (dataItem) {
        let seriesDataItem = getSeriesItem(dataItem.get('category'));

        if (seriesDataItem) {
          let index = series.dataItems.indexOf(seriesDataItem);

          let column = seriesDataItem.get('graphics');

          let fy =
            yRenderer.positionToCoordinate(yAxis.indexToPosition(index)) -
            column.height() / 2;

          if (index != dataItem.get('index')) {
            dataItem.set('index', index);

            let x = column.x();
            let y = column.y();

            column.set('dy', -(fy - y));
            column.set('dx', x);

            column.animate({ key: 'dy', to: 0, duration: 600, easing: easing });
            column.animate({ key: 'dx', to: 0, duration: 600, easing: easing });
          } else {
            column.animate({ key: 'y', to: fy, duration: 600, easing: easing });
            column.animate({ key: 'x', to: 0, duration: 600, easing: easing });
          }
        }
      });

      yAxis.dataItems.sort(function (x, y) {
        return x.get('index') - y.get('index');
      });
    }

    series.columns.template.events.on('click', (e) => {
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
    if (config.showDetail) {
      // series.bullets.push(()=> {
      //   return am5.Bullet.new(this.root, {
      //     locationX: 1.011,
      //     sprite: am5.Label.new(this.root, {
      //       text: "{valueX}",
      //       centerY: am5.p50,
      //       centerX: am5.p0,
      //       populateText: true,
      //       fontSize:'10px',
      //     })
      //   });
      // });
      series.bullets.push(() => {
        const label = am5.Label.new(this.root, {
          text: '{valueX}',
          centerY: am5.p50,
          centerX: am5.p0,
          populateText: true,
          fontSize: '1rem',
          fontFamily: 'IRANSansFaNum',
          fontWeight: 'bolder',
        });
        if (config.numberShorthand) {
          // Apply transform to valueY
          label.adapters.add('text', (text, target) => {
            const dataItem = target.dataItem as any;
            if (dataItem) {
              const value = dataItem.get('valueX');
              return this._numberAbbreviationPipe.transform(value);
            }
            return text;
          });
        }
        return am5.Bullet.new(this.root, {
          locationX: 1,
          sprite: label,
        });
      });
    }
    yAxis.data.setAll(this.data);
    series.data.setAll(this.data);

    series.appear(1000);
    chart.appear(1000, 100);
  }
}
