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
  selector: 'column-bar-chart',
  templateUrl: './column-bar-chart.component.html',
  standalone: false,
})
export class ColumnBarChartComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null;
  @Input() data: any;
  title: any;
  @Output() dataItemClick = new EventEmitter<any>();
  configLevelBackGroundColor: any = '#fff';
  @Output() openCategurieByChart = new EventEmitter<any>();

  private root!: am5.Root;

  constructor(private _numberAbbreviationPipe: NumberAbbreviationPipe) {}

  async ngOnChanges(changes: SimpleChanges) {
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
  /**
   * دریافت رنگ بر اساس درصد تحقق (طیف ۵ قسمتی + زیر صفر)
   */
  private getColorByPercentage(percent: number): am5.Color {
    if (isNaN(percent)) return am5.color('#CCCCCC');

    if (percent < 0) return am5.color('#8B0000'); // زیر صفر -> قرمز تیره
    if (percent < 20) return am5.color('#FF4D4D'); // 0-20 -> قرمز
    if (percent < 40) return am5.color('#FF8C42'); // 20-40 -> نارنجی
    if (percent < 60) return am5.color('#FFD966'); // 40-60 -> زرد
    if (percent < 80) return am5.color('#A3D9A5'); // 60-80 -> سبز روشن
    return am5.color('#4CAF50'); // 80-100 -> سبز
  }

  renderChart() {
    let level = this.config.chartConfig.find(
      (c) => c.id == this.config.chartConfigId,
    ).configLevel;
    this.title = this.config.chartConfig[level].title;
    let mainConfig = JSON.parse(
      this.config.chartConfig.find((c) => c.id == this.config.chartConfigId)
        .configJson,
    );
    this.configLevelBackGroundColor = this.config.chartConfig[level]
      .backGroundColor
      ? this.config.chartConfig[level].backGroundColor
      : '#FFF';

    try {
      this.root = am5.Root.new(`chartdiv-${this.config.id}`);
    } catch (error) {
      document.getElementById(`chartdiv-${this.config.id}`).innerHTML = '';
      if (this.root) this.root.dispose();
      this.renderChart();
      return;
    }
    this.root._logo.dispose();
    this.root.setThemes([am5themes_Animated.new(this.root)]);

    let chart = this.root.container.children.push(
      am5xy.XYChart.new(this.root, {
        panX: true,
        panY: true,
        wheelX: 'panX',
        wheelY: 'zoomX',
        pinchZoomX: true,
        paddingLeft: 1,
        paddingRight: 1,
        paddingTop: 25,
      }),
    );

    let cursor = chart.set('cursor', am5xy.XYCursor.new(this.root, {}));
    cursor.lineY.set('visible', false);

    let xRenderer = am5xy.AxisRendererX.new(this.root, {
      minGridDistance: 60,
      minorGridEnabled: true,
    });

    xRenderer.labels.template.setAll({
      rotation: -90,
      centerY: am5.p50,
      centerX: am5.p100,
      paddingRight: 15,
      fontFamily: 'IRANSansFaNum',
      fontWeight: 'bolder',
    });

    xRenderer.grid.template.setAll({
      location: 1,
    });

    let xAxis = chart.xAxes.push(
      am5xy.CategoryAxis.new(this.root, {
        maxDeviation: 0.7,
        categoryField: mainConfig.categoryField,
        renderer: xRenderer,
        tooltip: am5.Tooltip.new(this.root, {}),
      }),
    );

    let yRenderer = am5xy.AxisRendererY.new(this.root, {
      strokeOpacity: 0.1,
    });

    let yAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(this.root, {
        maxDeviation: 0.7,
        renderer: yRenderer,
      }),
    );
    yAxis.set('extraMax', 0.15);

    xAxis.get('renderer').labels.template.setAll({
      fill: am5.color('#292D32'),
      fontSize: '0.86rem',
      maxHeight: 100,
      oversizedBehavior: `${mainConfig.showDetail ? 'none' : 'truncate'}`,
      textAlign: 'center',
      direction: 'rtl',
      fontFamily: 'IRANSansFaNum',
    });

    yAxis.get('renderer').labels.template.setAll({
      fontFamily: 'IRANSansFaNum',
      fill: am5.color('#292D32'),
      fontSize: '0.86rem',
    });

    if (!this.config.chartConfig || this.config.chartConfig.length === 0) {
      chart.appear(100, 100);
      return;
    }

    let allCategories = new Set<string>();
    let allSeriesData: any[] = [];
    var multiResource = this.config.chartConfig[0].isMultiResource;

    for (
      let i = 0;
      i < (multiResource ? this.config.chartConfig.length : 1);
      i++
    ) {
      let config = JSON.parse(
        this.config.chartConfig[multiResource ? i : level].configJson,
      );
      let categoryField = config.categoryField;

      if (
        i == 0 ||
        this.config.chartConfig[multiResource ? i : level].isMultiResource
      ) {
        let currentData: any[] = [];

        if (
          this.config.chartConfig.length === 1 ||
          !this.config.chartConfig[multiResource ? i : level].isMultiResource ||
          !Array.isArray(this.data[multiResource ? i : level])
        ) {
          currentData = Array.isArray(this.data) ? this.data : [];
        } else {
          currentData = Array.isArray(this.data[multiResource ? i : level])
            ? this.data[multiResource ? i : level]
            : [];
        }

        allSeriesData.push({
          data: currentData,
          config: config,
          categoryField: categoryField,
          valueField: config.valueField,
          index: i,
        });

        currentData.forEach((item) => {
          if (item && item[categoryField]) {
            allCategories.add(item[categoryField]);
          }
        });
      }
    }
    let baseData = Array.from(allCategories).map((category) => ({
      [mainConfig.categoryField]: category,
    }));

    xAxis.data.setAll(baseData);

    for (
      let i = 0;
      i < (multiResource ? this.config.chartConfig.length : 1);
      i++
    ) {
      let chartConfigItem = this.config.chartConfig[multiResource ? i : level];
      let config = JSON.parse(chartConfigItem.configJson);
      let categoryField = config.categoryField || mainConfig.categoryField;

      let series = chart.series.push(
        am5xy.ColumnSeries.new(this.root, {
          name: `${chartConfigItem.title}`,
          xAxis: xAxis,
          yAxis: yAxis,
          valueYField: config.valueField,
          sequencedInterpolation: true,
          categoryXField: categoryField,
          clustered: true,
          tooltip: am5.Tooltip.new(this.root, {
            labelText: '{valueY}',
          }),
        }),
      );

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

      series.set('fill', am5.color(config.color));
      series.set('stroke', am5.color(config.color));

      if (config.showValueOnBar !== false) {
        series.bullets.push(() => {
          const label = am5.Label.new(this.root, {
            text: '{valueY}',
            centerY: am5.p100,
            centerX: am5.p50,
            populateText: true,
            fontSize: '0.7rem',
            fontFamily: 'IRANSansFaNum',
            fontWeight: 'bolder',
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

      series.columns.template.setAll({
        tooltipText: '{valueY}',
        fill: am5.color(config.color),
        stroke: am5.color(config.color),
        cornerRadiusTL: 5,
        cornerRadiusTR: 5,
        strokeOpacity: 0,
      });

      let seriesData = [];
      let sourceData: any[] = [];

      if (this.data) {
        if (
          (this.config.chartConfig.length === 1 &&
            !this.config.chartConfig[multiResource ? i : level]
              .isMultiResource) ||
          !Array.isArray(this.data[multiResource ? i : level])
        ) {
          sourceData = Array.isArray(this.data) ? this.data : [];
        } else {
          sourceData = Array.isArray(this.data[multiResource ? i : level])
            ? this.data[i]
            : [];
        }
      }

      let sourceDataMap = new Map();
      sourceData.forEach((item) => {
        if (item && item[categoryField]) {
          sourceDataMap.set(item[categoryField], item);
        }
      });
      baseData.forEach((baseItem) => {
        const category = baseItem[mainConfig.categoryField];
        const sourceItem = sourceDataMap.get(category);

        if (sourceItem) {
          seriesData.push({
            ...baseItem,
            ...sourceItem,
          });
        } else if (this.config.chartConfig[0].showDiffrent) {
          seriesData.push({
            ...baseItem,
            [config.valueField]: 0,
            [categoryField]: category,
          });
        }
      });
      if (seriesData?.length > 0) {
        series.data.setAll(seriesData);
      } else if (this.data) {
        series.data.setAll(this.data);
      } else {
        series.data.setAll(seriesData);
      }
      series.appear(100);
    }

    if (mainConfig.numberShorthand) {
      yAxis.get('renderer').labels.template.adapters.add('text', (text) => {
        if (text) {
          const numValue = parseFloat(text.replace(/,/g, ''));
          if (!isNaN(numValue)) {
            return this._numberAbbreviationPipe.transform(numValue);
          }
        }
        return text;
      });
    }

    const chartConfigLength = this.config.chartConfig
      ? this.config.chartConfig.length
      : 0;

    // ==================== بخش اصلی با تغییرات نهایی ====================
    if (
      chartConfigLength === 2 &&
      this.data &&
      this.config.chartConfig[0].showDiffrent
    ) {
      let config1 = JSON.parse(this.config.chartConfig[0].configJson);
      let config2 = JSON.parse(this.config.chartConfig[1].configJson);

      let series1Name = this.config.chartConfig[0].title;
      let series2Name = this.config.chartConfig[1].title;
      let categoryField =
        config1.categoryField ||
        config2.categoryField ||
        mainConfig.categoryField;

      let series1 = chart.series.values[0];
      let series2 = chart.series.values[1];

      if (series1 && series2) {
        let series1Data = series1.data.values || [];
        let series2Data = series2.data.values || [];

        let differenceData = [];

        baseData.forEach((baseItem) => {
          const category = baseItem[mainConfig.categoryField];

          let item1 = series1Data.find(
            (item) => item && item[categoryField] === category,
          );
          let item2 = series2Data.find(
            (item) => item && item[categoryField] === category,
          );

          let value1 = item1 ? item1[config1.valueField] || 0 : 0;
          let value2 = item2 ? item2[config2.valueField] || 0 : 0;

          let difference = value1 - value2;
          let percentage = 0;

          // محاسبه صحیح درصد تحقق (value2 نسبت به value1)
          if (value1 !== 0) {
            percentage = (value2 / Math.abs(value1)) * 100;
          } else {
            percentage = value2 === 0 ? 100 : 0;
          }

          let diffItem: any = {
            [categoryField]: category,
            difference: Math.abs(difference),
            actualDifference: difference,
            percentage: percentage,
            isPositive: difference >= 0,
            value1: value1,
            value2: value2,
            series1Name: series1Name,
            series2Name: series2Name,
            displayPercentage: percentage,
          };

          differenceData.push(diffItem);
        });

        if (differenceData.length > 0) {
          // مرتب‌سازی داده‌ها بر اساس درصد از زیاد به کم
          differenceData.sort((a, b) => {
            if (
              typeof a.percentage === 'number' &&
              typeof b.percentage === 'number'
            ) {
              return b.percentage - a.percentage;
            }
            return 0;
          });

          // به‌روزرسانی baseData بر اساس ترتیب جدید
          baseData = differenceData.map((item) => ({
            [mainConfig.categoryField]: item[categoryField],
          }));

          // به‌روزرسانی xAxis با داده‌های مرتب شده
          xAxis.data.setAll(baseData);

          // به‌روزرسانی داده‌های سری اول و دوم با ترتیب جدید
          if (series1 && series2) {
            let series1NewData = [];
            let series2NewData = [];

            differenceData.forEach((diffItem) => {
              const category = diffItem[categoryField];
              let item1 = series1Data.find(
                (item) => item && item[categoryField] === category,
              );
              let item2 = series2Data.find(
                (item) => item && item[categoryField] === category,
              );

              if (item1) {
                series1NewData.push(item1);
              } else {
                series1NewData.push({
                  [categoryField]: category,
                  [config1.valueField]: 0,
                });
              }

              if (item2) {
                series2NewData.push(item2);
              } else {
                series2NewData.push({
                  [categoryField]: category,
                  [config2.valueField]: 0,
                });
              }
            });

            series1.data.setAll(series1NewData);
            series2.data.setAll(series2NewData);
          }

          // ========== اضافه کردن محور Y دوم برای درصد ==========
          let yAxisRight = chart.yAxes.push(
            am5xy.ValueAxis.new(this.root, {
              maxDeviation: 0.5,
              renderer: am5xy.AxisRendererY.new(this.root, {
                opposite: true,
                strokeOpacity: 0.1,
              }),
              numberFormat: "#.##'%'",
              min: 0,
              max: 120,
              strictMinMax: true,
            }),
          );

          yAxisRight.get('renderer').labels.template.setAll({
            fontFamily: 'IRANSansFaNum',
            fill: am5.color('#71aaf5'),
            fontSize: '0.86rem',
          });

          // ========== اضافه کردن سری خطی برای نمایش درصد ==========
          let percentageLineSeries = chart.series.push(
            am5xy.LineSeries.new(this.root, {
              name: 'درصد تحقق',
              xAxis: xAxis,
              yAxis: yAxisRight,
              valueYField: 'percentage',
              categoryXField: categoryField,
              stroke: am5.color('#71aaf5'),
              fill: am5.color('#71aaf5'),
              tooltip: am5.Tooltip.new(this.root, {
                labelText: 'درصد تحقق: {percentage.formatNumber("#.##")}%',
              }),
            }),
          );

          // تنظیمات Fill برای رنگ زیر خط (Area)
          percentageLineSeries.fills.template.setAll({
            fillOpacity: 0.2,
            visible: true,
            fill: am5.color('#71aaf5'),
          });

          // تنظیم ضخامت خط
          percentageLineSeries.strokes.template.setAll({
            strokeWidth: 2,
          });

          // تنظیم داده برای سری درصد
          percentageLineSeries.data.setAll(differenceData);

          // اضافه کردن نقاط (bullets) روی خط درصد
          percentageLineSeries.bullets.push(() => {
            let circle = am5.Circle.new(this.root, {
              radius: 5,
              fill: am5.color('#FFFFFF'),
              stroke: am5.color('#71aaf5'),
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
                config: { ...config1, isPercentage: true },
              });
            });

            return am5.Bullet.new(this.root, {
              locationY: 1.0,
              sprite: circle,
            });
          });

          // ========== لیبل درصد روی نقاط خط (بالای نقطه) ==========
          percentageLineSeries.bullets.push(() => {
            const label = am5.Label.new(this.root, {
              text: '',
              centerY: am5.p100,
              centerX: am5.p50,
              populateText: true,
              fontSize: '0.7rem',
              fontFamily: 'IRANSansFaNum',
              fontWeight: 'bolder',
              fill: am5.color('#eb0a0a'),
              //dy: -12
            });

            label.adapters.add('text', (text, target) => {
              const dataItem = target.dataItem as any;
              if (dataItem) {
                const context = dataItem.dataContext;
                if (context && context.percentage !== undefined) {
                  let formattedPercentage: string;

                  if (
                    Math.abs(context.percentage) < 0.1 &&
                    context.percentage !== 0
                  ) {
                    formattedPercentage = context.percentage.toExponential(2);
                  } else if (Math.abs(context.percentage) >= 1000) {
                    formattedPercentage = context.percentage.toFixed(0);
                  } else if (Math.abs(context.percentage) >= 100) {
                    formattedPercentage = context.percentage.toFixed(1);
                  } else {
                    formattedPercentage = context.percentage.toFixed(2);
                  }

                  formattedPercentage = formattedPercentage
                    .replace(/(\.\d*?[1-9])0+$/, '$1')
                    .replace(/\.$/, '');

                  return formattedPercentage + '%';
                }
              }
              return text;
            });

            return am5.Bullet.new(this.root, {
              locationY: 0,
              sprite: label,
            });
          });

          // ========== ستون اختلاف (Difference Series) ==========
          let differenceSeries = chart.series.push(
            am5xy.ColumnSeries.new(this.root, {
              name: 'اختلاف',
              xAxis: xAxis,
              yAxis: yAxis,
              valueYField: 'difference',
              categoryXField: categoryField,
              clustered: true,
              tooltip: am5.Tooltip.new(this.root, {
                labelText: `{series1Name}: {value1}\n{series2Name}: {value2}\nاختلاف: {actualDifference}\nدرصد تحقق: {percentage.formatNumber("#.##")}%`,
              }),
            }),
          );

          differenceSeries.columns.template.setAll({
            tooltipText: `{series1Name}: {value1}\n{series2Name}: {value2}\nاختلاف: {actualDifference}\nدرصد تحقق: {percentage.formatNumber("#.##")}%`,
            fill: am5.color('#4CAF50'),
            stroke: am5.color('#4CAF50'),
            cornerRadiusTL: 5,
            cornerRadiusTR: 5,
            strokeOpacity: 0,
          });

          // اعمال طیف رنگ بر اساس درصد تحقق برای ستون اختلاف
          differenceSeries.columns.template.adapters.add(
            'fill',
            (fill, target) => {
              let dataItem = target.dataItem;
              if (dataItem) {
                let context = dataItem.dataContext as any;
                if (context && typeof context.percentage === 'number') {
                  return this.getColorByPercentage(context.percentage);
                }
              }
              return am5.color('#CCCCCC');
            },
          );

          differenceSeries.columns.template.adapters.add(
            'stroke',
            (stroke, target) => {
              let dataItem = target.dataItem;
              if (dataItem) {
                let context = dataItem.dataContext as any;
                if (context && typeof context.percentage === 'number') {
                  return this.getColorByPercentage(context.percentage);
                }
              }
              return am5.color('#CCCCCC');
            },
          );

          // ========== لیبل اختلاف بالای ستون ==========
          differenceSeries.bullets.push(() => {
            const label = am5.Label.new(this.root, {
              centerY: am5.p100,
              centerX: am5.p50,
              populateText: true,
              fontSize: '0.7rem',
              fontFamily: 'IRANSansFaNum',
              fontWeight: 'bolder',
            });

            label.adapters.add('text', (text, target) => {
              const dataItem = target.dataItem as any;
              if (dataItem) {
                const context = dataItem.dataContext as any;
                if (context && context.difference !== undefined) {
                  return this._numberAbbreviationPipe.transform(
                    context.difference,
                  );
                }
              }
              return text;
            });

            return am5.Bullet.new(this.root, {
              locationY: 1.0,
              sprite: label,
            });
          });

          // تنظیم عرض ستون اختلاف
          differenceSeries.columns.template.setAll({
            width: am5.percent(70),
            dx: 0,
            dy: 0,
          });

          differenceSeries.data.setAll(differenceData);
          differenceSeries.appear(100);

          // اطمینان از نمایش خط درصد با انیمیشن
          percentageLineSeries.appear(100);

          // اضافه کردن سری خط درصد به legend
          let legend = chart.children.push(
            am5.Legend.new(this.root, {
              centerX: am5.p50,
              x: am5.p50,
              y: am5.p100,
              centerY: am5.p100,
              layout: am5.GridLayout.new(this.root, {
                maxColumns: 3,
              }),
            }),
          );

          legend.data.setAll(chart.series.values);
          legend.labels.template.setAll({
            fontSize: '0.86rem',
            fill: am5.color('#292D32'),
          });

          legend.markers.template.setAll({
            width: 20,
            height: 10,
          });

          chart.set('paddingBottom', 40);
        }
      }
    }

    let showDetailConfig = this.config.chartConfig.find(
      (c) => JSON.parse(c.configJson).showDetail,
    );

    if (showDetailConfig && chartConfigLength !== 2) {
      let legend = chart.children.push(
        am5.Legend.new(this.root, {
          centerX: am5.p50,
          x: am5.p50,
          y: am5.p100,
          centerY: am5.p100,
          layout: am5.GridLayout.new(this.root, {
            maxColumns: 3,
          }),
        }),
      );

      legend.data.setAll(chart.series.values);

      legend.labels.template.setAll({
        fontSize: '0.86rem',
        fill: am5.color('#292D32'),
      });

      legend.markers.template.setAll({
        width: 20,
        height: 10,
      });

      chart.set('paddingBottom', 40);
    }

    chart.appear(100, 100);
  }
}
