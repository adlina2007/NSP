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
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import * as am5percent from '@amcharts/amcharts5/percent';

@Component({
  selector: 'funnel-chart',
  templateUrl: './funnel-chart.component.html',
  standalone: false,
})
export class FunnelChartComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null;
  @Output() openCategurieByChart = new EventEmitter<any>();

  @Input() data: any;
  @Output() dataItemClick = new EventEmitter<any>();
  title: any;
  configLevelBackGroundColor: any = '#fff';

  private root!: am5.Root;

  constructor() {}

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

    // Create chart
    // https://www.amcharts.com/docs/v5/charts/percent-charts/sliced-chart/
    let chart = this.root.container.children.push(
      am5percent.SlicedChart.new(this.root, {
        layout: this.root.verticalLayout,
      }),
    );

    // Create series
    // https://www.amcharts.com/docs/v5/charts/percent-charts/sliced-chart/#Series
    let series = chart.series.push(
      am5percent.FunnelSeries.new(this.root, {
        alignLabels: config.alignLabels,
        orientation: config.orientation,
        valueField: config.valueField,
        categoryField: config.categoryField,
      }),
    );

    // Add tooltips to show dynamic data on hover
    series.set(
      'tooltip',
      am5.Tooltip.new(this.root, {
        labelText: `{${config.categoryField}}: {${config.valueField}}`,
      }),
    );

    // Ensure that tooltips are enabled for series slices
    series.slices.template.set(
      'tooltipText',
      `{${config.categoryField}}: {${config.valueField}}`,
    );

    series.slices.template.events.on('click', (e) => {
      //console.log('bar chart click --> ', e);
      //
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
      //console.log('bar chart data --> ', selectedData);
      //
      this.dataItemClick.emit({
        widget: this.config,
        selectedData: selectedData,
        config: config,
      });
    });
    // Set data
    // https://www.amcharts.com/docs/v5/charts/percent-charts/sliced-chart/#Setting_data
    series.labels.template.setAll({
      fill: am5.color('#C5C5C5'),
      forceHidden: config.showDetail ? false : true,
      fontFamily: 'IRANSansFaNum',
      centerX: 0,
      centerY: 0,
    });
    series.ticks.template.setAll({
      forceHidden: config.showDetail ? false : true,
    });
    series.data.setAll(this.data);

    // Play initial series animation
    // https://www.amcharts.com/docs/v5/concepts/animations/#Animation_of_series
    series.appear();

    // Make stuff animate on load
    // https://www.amcharts.com/docs/v5/concepts/animations/
    chart.appear(1000, 100);
  }
}
