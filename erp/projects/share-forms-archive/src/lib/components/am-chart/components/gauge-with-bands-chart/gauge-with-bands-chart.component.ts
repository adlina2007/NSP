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
import * as am5radar from '@amcharts/amcharts5/radar';
import { ArraysService, globalization, LanguageService } from 'common-services';

// Component declaration
@Component({
  selector: 'gauge-with-bands-chart',
  templateUrl: './gauge-with-bands-chart.component.html',
  standalone: false,
})
export class GaugeWithBandsComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null; // Input property for configuration
  @Input() data: any; // Input property for data
  @Output() openCategurieByChart = new EventEmitter<any>();

  title: any;
  configLevelBackGroundColor: any = '#fff';

  private root!: am5.Root; // Variable to store the amCharts root element
  g = globalization;
  showErr: boolean = false;
  gaugeValue: any = 0;
  gaugeValueFormula: any = 0;
  level: any = 0;
  constructor(
    private _arrays: ArraysService,
    public _language: LanguageService,
  ) {}

  // Lifecycle hook for changes in input properties
  async ngOnChanges(changes: SimpleChanges) {
    if (changes['data']?.currentValue) {
      if (this.config.isModal)
        setTimeout(() => {
          this.renderChart();
        }, 500);
      else this.renderChart(); // Re-render the chart when data changes
    }
  }

  // Lifecycle hook for after the view initializes
  ngAfterViewInit(): void {}

  // Lifecycle hook for component destruction
  ngOnDestroy(): void {
    if (this.root) {
      this.root.dispose(); // Dispose of the amCharts root element to prevent memory leaks
    }
  }
  getSubDashboad() {
    if (this.config.chartConfig[this.level].subCategorieId) {
      this.getSubCategory(
        this.gaugeValue,
        this.config.chartConfig[this.level].subCategorieId,
        this.config.chartConfig[this.level].subFilterId,
      );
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
  getVariableValueAsync(variableId): Promise<number> {
    return new Promise((resolve) => {
      const variableKey = `${variableId}_number`;
      let attempts = 0;
      const maxAttempts = 200;

      const interval = setInterval(() => {
        attempts++;
        const element = document.getElementById(variableKey) as any;

        if (
          element &&
          element.value !== undefined &&
          element.value !== null &&
          element.value !== ''
        ) {
          clearInterval(interval);
          resolve(parseFloat(element.value) || 0);
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          resolve(0);
        }
      }, 100);
    });
  }
  safeEval(expression) {
    try {
      const sanitized = expression.replace(/[^0-9+\-*/().]/g, '');
      const result = Function(`'use strict'; return (${sanitized})`)();

      if (!isFinite(result)) {
        return 0;
      }

      return parseFloat(result.toFixed(6));
    } catch (error) {
      console.error('Error evaluating expression:', expression, error);
      return 0;
    }
  }

  async handleFormulaEvaluation() {
    try {
      const formula = this.config.chartConfig[0].localFormula;
      if (!isNaN(parseFloat(formula))) {
        this.gaugeValueFormula = parseFloat(formula);
      } else {
        const evaluatedValue = await this.evaluateFormula(formula);
        this.gaugeValueFormula = evaluatedValue;
      }
    } catch (error) {
      console.error('Error evaluating formula:', error);

      this.gaugeValueFormula = 0;
    }
  }
  async evaluateFormula(formula) {
    const cleanFormula = formula.replace(/\s+/g, '');
    const variableRegex = /@(\d+)/g;
    const variables = [];
    let match;
    while ((match = variableRegex.exec(cleanFormula)) !== null) {
      if (!variables.includes(match[1])) {
        variables.push(match[1]);
      }
    }

    const valuePromises = variables.map((variableId) =>
      this.getVariableValueAsync(variableId),
    );

    const values = await Promise.all(valuePromises);

    let expression = cleanFormula;

    variables.forEach((variableId, index) => {
      const variableName = `@${variableId}`;
      const variableValue = values[index];
      expression = expression.replaceAll(
        variableName,
        variableValue.toString(),
      );
    });
    var safeEval = this.safeEval(expression);
    return safeEval;
  }
  async renderChart() {
    this.level = this.config.chartConfig.find(
      (c) => c.id == this.config.chartConfigId,
    ).configLevel;
    this.title = this.config.chartConfig[this.level].title;
    // Create root element
    let config = JSON.parse(
      this.config.chartConfig.find((c) => c.id == this.config.chartConfigId)
        .configJson,
    );
    this.configLevelBackGroundColor = this.config.chartConfig[this.level]
      .backGroundColor
      ? this.config.chartConfig[this.level].backGroundColor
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

    // Set themes
    this.root.setThemes([am5themes_Animated.new(this.root)]);

    // Create chart
    var chart = this.root.container.children.push(
      am5radar.RadarChart.new(this.root, {
        panX: false,
        panY: false,
        startAngle: 160,
        endAngle: 380,
      }),
    );
    var axisRenderer = am5radar.AxisRendererCircular.new(this.root, {
      innerRadius: -40,
    });
    axisRenderer.set('stroke', am5.color(0x0000ff)); // Set stroke color to blue

    var xAxis = chart.xAxes.push(
      am5xy.ValueAxis.new(this.root, {
        maxDeviation: 0,
        min: 0,
        max: 100,
        strictMinMax: true,
        renderer: axisRenderer,
      }),
    );
    xAxis
      .get('renderer')
      .labels.template.setAll({
        fill: am5.color(0x0000ff),
        fontFamily: 'IRANSansFaNum',
      }); // Set label color to blue

    // Add ranges (bands) with labels in Persian
    var addRange = function (start, end, color, label) {
      var range = xAxis.createAxisRange(
        xAxis.makeDataItem({ value: start, endValue: end }),
      );
      range
        .get('axisFill')
        .setAll({ fill: am5.color(color), fillOpacity: 0.8 });
      range.get('label').setAll({
        text: label,
        inside: true,
        fill: am5.color(0xffffff),
        centerX: am5.percent(50),
        centerY: am5.percent(50),
        textAlign: 'center',
        rotation: 0,
        direction: 'rtl',
        fontFamily: 'IRANSansFaNum',
      });
    };

    addRange(0, 20, 0xff0000, this.g[this._language.lang].bad); // Red
    addRange(20, 40, 0xffa500, this.g[this._language.lang].weak); // Orange
    addRange(40, 60, 0xffcc00, this.g[this._language.lang].medium); // Yellow
    addRange(60, 80, 0x7fff00, this.g[this._language.lang].good); // Light Green
    addRange(80, 100, 0x00ff00, this.g[this._language.lang].best); // Green

    // Add clock hand
    var axisDataItem = xAxis.makeDataItem({});
    var clockHand = am5radar.ClockHand.new(this.root, {
      pinRadius: am5.percent(20),
      radius: am5.percent(100),
      bottomWidth: 40,
    });
    var bullet = axisDataItem.set(
      'bullet',
      am5xy.AxisBullet.new(this.root, { sprite: clockHand }),
    );
    xAxis.createAxisRange(axisDataItem);

    var label = chart.radarContainer.children.push(
      am5.Label.new(this.root, {
        fill: am5.color(0xffffff),
        centerX: am5.percent(50),
        textAlign: 'center',
        fontFamily: 'IRANSansFaNum',
        centerY: am5.percent(50),
        fontSize: this.config.rowSpan > 3 ? 16 : 12,
      }),
    );
    //
    // Create axis and its renderer
    if (this.config.chartConfig[0].localFormula) {
      await setTimeout(async () => {
        await this.handleFormulaEvaluation();
        this.showErr = false;
        if (this.gaugeValueFormula > 100) {
          this.showErr = true;
        }
        axisDataItem.set('value', this.gaugeValueFormula);
        this.gaugeValue = this.gaugeValueFormula;
        bullet.get('sprite').on('rotation', function () {
          var value = axisDataItem.get('value');
          var text = value.toFixed(1);
          var fill = am5.color(0x000000);
          xAxis.axisRanges.each(function (axisRange) {
            if (
              value >= axisRange.get('value') &&
              value <= axisRange.get('endValue')
            ) {
              fill = axisRange.get('axisFill').get('fill');
            }
          });
          label.set('text', text);
        });
      }, 500);
    } else {
      this.showErr = false;

      if (this.config.data[0][config.valueField] > 100) {
        this.showErr = true;
      }
      axisDataItem.set('value', this.config.data[0][config.valueField]);
      this.gaugeValue = this.config.data[0][config.valueField];
      bullet.get('sprite').on('rotation', function () {
        var value = axisDataItem.get('value');
        var text = value.toFixed(1);
        var fill = am5.color(0x000000);
        xAxis.axisRanges.each(function (axisRange) {
          if (
            value >= axisRange.get('value') &&
            value <= axisRange.get('endValue')
          ) {
            fill = axisRange.get('axisFill').get('fill');
          }
        });
        label.set('text', text);
        // bullet.get("sprite").set("fill", fill); // Fixed line
      });
    }
  }
}
