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
  selector: 'clustered_column_chart',
  templateUrl: './clustered-column-chart.component.html',
  standalone: false,
})
export class ClusteredColumnChart
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null;
  @Input() data: any;
  title: any;
  @Output() dataItemClick = new EventEmitter<any>();
  @Output() openCategurieByChart = new EventEmitter<any>();

  configLevelBackGroundColor: any = '#fff';

  private root!: am5.Root;

  constructor(private _numberAbbreviationPipe: NumberAbbreviationPipe) {}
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
      am5xy.XYChart.new(this.root, {
        panX: false,
        panY: false,
        paddingLeft: 0,
        paddingTop: 50,
        wheelX: 'panX',
        wheelY: 'zoomX',
        layout: this.root.verticalLayout,
      }),
    );

    let legend = chart.children.push(
      am5.Legend.new(this.root, {
        centerX: am5.p50,
        x: am5.p50,
      }),
    );

    let xRenderer = am5xy.AxisRendererX.new(this.root, {
      cellStartLocation: 0.1,
      cellEndLocation: 0.9,
      minorGridEnabled: true,
    });
    xRenderer.labels.template.setAll({
      rotation: -90, // چرخش 90 درجه به سمت چپ (منفی)
      centerY: am5.p50,
      centerX: am5.p100,
      paddingRight: 10, // فاصله از محور
      fontFamily: 'IRANSansFaNum',
    });

    let xAxis = chart.xAxes.push(
      am5xy.CategoryAxis.new(this.root, {
        categoryField: config.categoryField,
        renderer: xRenderer,
        tooltip: am5.Tooltip.new(this.root, {}),
      }),
    );

    xRenderer.grid.template.setAll({
      location: 1,
    });
    xAxis.get('renderer').labels.template.setAll({
      fill: am5.color('#292D32'),
      fontSize: '0.86rem',
      maxHeight: 70,
      oversizedBehavior: `${config.showDetail ? 'none' : 'truncate'}`,
      textAlign: 'center',
      direction: 'rtl',
      fontFamily: 'IRANSansFaNum',
    });
    xAxis.data.setAll(this.data);

    let yAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(this.root, {
        renderer: am5xy.AxisRendererY.new(this.root, {
          strokeOpacity: 0.1,
        }),
        extraMax: 0.1,
      }),
    );
    yAxis.get('renderer').labels.template.setAll({
      fontFamily: 'IRANSansFaNum',
    });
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

    // Define makeSeries function
    const makeSeries = (name, fieldName) => {
      let series = chart.series.push(
        am5xy.ColumnSeries.new(this.root, {
          name: name,
          xAxis: xAxis,
          yAxis: yAxis,
          valueYField: fieldName,
          categoryXField: config.categoryField,
        }),
      );

      series.columns.template.setAll({
        tooltipText: '{name}, {categoryX}:{valueY}',
        width: am5.percent(90),
        tooltipY: 0,
        strokeOpacity: 0,
      });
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

      series.data.setAll(this.data);
      series.appear();

      // if (config.showDetail) {
      series.bullets.push(() => {
        const label = am5.Label.new(this.root, {
          text: '{valueY}',
          centerY: am5.p100,
          centerX: am5.p50,
          populateText: true,
          fontSize: '0.7rem',
          fontFamily: 'IRANSansFaNum',
        });
        if (config.numberShorthand) {
          // Apply your transform function to valueY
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
      // }

      legend.data.push(series);
    };

    Object.keys(this.data[0]).forEach((fieldName) => {
      if (fieldName !== config.categoryField) {
        makeSeries(fieldName, fieldName);
      }
    });
    chart.appear(1000, 100);
  }
}
