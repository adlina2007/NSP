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
  selector: 'pie-chart',
  templateUrl: './pie-chart.component.html',
  standalone: false,
})
export class PieChartComponent implements AfterViewInit, OnDestroy, OnChanges {
  @Input() config: any = null;
  @Input() data: any;
  @Output() dataItemClick = new EventEmitter<any>();
  @Output() openCategurieByChart = new EventEmitter<any>();

  private root!: am5.Root;
  title: any;
  configLevelBackGroundColor: any = '#fff';

  constructor() {}

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['data']?.currentValue) {
      if (this.config.isModal) {
        setTimeout(() => {
          this.renderChart();
        }, 3500);
      } else {
        this.renderChart();
      }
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

  private hexToHsl(hex: string): { h: number; s: number; l: number } {
    hex = hex.replace(/^#/, '');
    let r = parseInt(hex.substring(0, 2), 16) / 255;
    let g = parseInt(hex.substring(2, 4), 16) / 255;
    let b = parseInt(hex.substring(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0,
      s = 0,
      l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = (g - b) / d + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / d + 2;
          break;
        case b:
          h = (r - g) / d + 4;
          break;
      }
      h /= 6;
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
  }

  private hslToHex(h: number, s: number, l: number): string {
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const hp = h / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r1 = 0,
      g1 = 0,
      b1 = 0;
    if (hp >= 0 && hp < 1) {
      r1 = c;
      g1 = x;
      b1 = 0;
    } else if (hp >= 1 && hp < 2) {
      r1 = x;
      g1 = c;
      b1 = 0;
    } else if (hp >= 2 && hp < 3) {
      r1 = 0;
      g1 = c;
      b1 = x;
    } else if (hp >= 3 && hp < 4) {
      r1 = 0;
      g1 = x;
      b1 = c;
    } else if (hp >= 4 && hp < 5) {
      r1 = x;
      g1 = 0;
      b1 = c;
    } else if (hp >= 5 && hp < 6) {
      r1 = c;
      g1 = 0;
      b1 = x;
    }
    const m = l - c / 2;
    const r = Math.round((r1 + m) * 255);
    const g = Math.round((g1 + m) * 255);
    const b = Math.round((b1 + m) * 255);
    const toHex = (v: number) => v.toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  private generateSpectrum(baseHex: string, count: number): string[] {
    const baseHsl = this.hexToHsl(baseHex);
    const spectrum: string[] = [];
    for (let i = 0; i < count; i++) {
      const lightness = 30 + (i / Math.max(1, count - 1)) * 40;
      spectrum.push(this.hslToHex(baseHsl.h, baseHsl.s, lightness));
    }
    return spectrum;
  }

  renderChart() {
    const level = this.config.chartConfig.find(
      (c) => c.id == this.config.chartConfigId,
    ).configLevel;
    this.title = this.config.chartConfig[level].title;

    const config = JSON.parse(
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

    (this.root as any)._logo?.dispose?.();
    this.root.setThemes([am5themes_Animated.new(this.root)]);

    const chart = this.root.container.children.push(
      am5percent.PieChart.new(this.root, { endAngle: 270 }),
    );

    const series = chart.series.push(
      am5percent.PieSeries.new(this.root, {
        valueField: config.valueField,
        categoryField: config.categoryField,
        endAngle: 270,
      }),
    );

    // تنظیم فونت برای tooltip پاپ‌آپ هنگام هاور روی بخش‌ها
    series.get('tooltip')?.label.template.setAll({
      fontFamily: 'IRANSansFaNum',
      fontSize: 12,
    });

    let colorArray: string[] = [];
    if (typeof config.color === 'string') {
      colorArray = this.generateSpectrum(config.color, this.data.length);
    } else if (Array.isArray(config.color)) {
      colorArray = config.color;
    }

    series.data.setAll(this.data);

    if (colorArray.length) {
      series.dataItems.forEach((di, i) => {
        const slice = di.get('slice');
        const col = am5.color(colorArray[i % colorArray.length]);
        slice.setAll({
          fill: col,
          stroke: col,
          fillOpacity: 1,
          strokeOpacity: 1,
        });
      });
      series.slices.template.setAll({ fillOpacity: 1, strokeOpacity: 1 });
    }

    // اگر لیبل تیک فعال باشد، فونت آن را تنظیم کنید
    if (series.labels.template) {
      series.labels.template.setAll({
        fontFamily: 'IRANSansFaNum',
        fontSize: 11,
      });
    }

    series.slices.template.events.on('click', (e) => {
      const selectedData = e.target.dataItem.dataContext;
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
        selectedData,
        config,
      });
    });

    series.states.create('hidden', { endAngle: -90 });

    //if (config.showDetail) {
    // تنظیم فونت برای لیبل‌های داخل نمودار (مقادیر و دسته‌بندی‌ها)
    series.labels.template.setAll({
      fill: am5.color('#222222'),
      forceHidden: !config.showDetail,
      textType: 'regular',
      centerX: 0,
      centerY: 0,
      fontFamily: 'IRANSansFaNum',
      fontSize: 11,
    });

    // تنظیم فونت برای لیبل‌هایی که به خطوط متصل هستند (ticks labels)
    series.ticks.template.setAll({ forceHidden: !config.showDetail });
    // let legend = chart.children.push(
    //   am5.Legend.new(this.root, {
    //  centerX: am5.p0,
    //           x: am5.percent(5),
    //           y: am5.percent(100),
    //     centerY: am5.percent(100),
    //     layout: am5.GridLayout.new(this.root, {}),
    //     width: am5.percent(100),
    //   }),
    // );

    // legend.labels.template.setAll({
    //   fontSize: 10,
    //   fill: am5.color('#000000'),
    //   fontFamily: 'IRANSansFaNum',
    //   textAlign: 'center',
    //   direction: 'ltr',
    //   fontWeight: 'bold',
    // });
    // legend.valueLabels.template.setAll({
    //   fontFamily: 'IRANSansFaNum',
    //   fontSize: 14,
    //   direction: 'ltr',
    //   fontWeight: 'bold',
    //   textAlign: 'center',
    //   fill: am5.color('#000000'),
    // });
    // legend.data.setAll(series.dataItems);
    //  }

    series.appear(1000, 100);
  }
}
