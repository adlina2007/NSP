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
import * as am5hierarchy from '@amcharts/amcharts5/hierarchy';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';

@Component({
  selector: 'simple-treemap-chart',
  templateUrl: './simple-treemap-chart.component.html',
  standalone: false,
})
export class SimpleTreemapChartComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null;
  @Output() dataItemClick = new EventEmitter<any>();
  @Output() openCategurieByChart = new EventEmitter<any>();

  @Input() data: any;

  private root!: am5.Root;
  configLevelBackGroundColor: any = '#fff';

  // یک کانواس مخفی و مشترک فقط برای اندازه‌گیری واقعی عرض متن با یک فونت مشخص
  private static measureCanvas: HTMLCanvasElement;

  constructor() {}

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['data']?.currentValue) {
      if (this.config.isModal)
        setTimeout(() => {
          this.renderChart();
        }, 500);
      else {
        this.renderChart();
      }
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

  transformDataForChart(
    inputData: any[],
    categoryField: string,
    valueField: string,
    groupField?: string,
  ): any {
    if (groupField) {
      const groups = {};

      inputData.forEach((item) => {
        const groupKey = item[groupField];
        if (!groups[groupKey]) {
          groups[groupKey] = [];
        }
        groups[groupKey].push(item);
      });

      return {
        name: 'Root',
        value: 0,
        children: Object.keys(groups).map((groupName) => {
          const items = groups[groupName];
          const totalValue = items.reduce(
            (sum, item) => sum + (item[valueField] || 0),
            0,
          );

          return {
            name: groupName,
            value: totalValue,
            children: items.map((item) => ({
              [categoryField]: item[categoryField],
              [valueField]: item[valueField],
              [groupField]: item[groupField],
            })),
          };
        }),
      };
    }

    return {
      name: 'Root',
      children: inputData.map((item) => ({
        [categoryField]: item[categoryField],
        [valueField]: item[valueField],
      })),
    };
  }

  // --- ابزارهای اندازه‌گیری متن -------------------------------------------

  /** عرض واقعی یک رشته متن را با یک فونت مشخص، با استفاده از canvas اندازه می‌گیرد */
  private measureTextWidth(text: string, font: string): number {
    if (!SimpleTreemapChartComponent.measureCanvas) {
      SimpleTreemapChartComponent.measureCanvas = document.createElement('canvas');
    }
    const context = SimpleTreemapChartComponent.measureCanvas.getContext('2d');
    context.font = font;
    return context.measureText(text ?? '').width;
  }

  /** عرض پهن‌ترین «کلمه‌ی تکی» متن را برمی‌گرداند؛ برای اینکه بفهمیم wrap بدون شکستن کلمه اصلاً امکان‌پذیر هست یا نه */
  private longestWordWidth(text: string, font: string): number {
    const words = (text ?? '').split(' ').filter((w) => w.length > 0);
    if (words.length === 0) return 0;
    return Math.max(...words.map((w) => this.measureTextWidth(w, font)));
  }

  /** با wrap کلمه‌به‌کلمه (شبیه‌ساز رفتار CSS word-wrap)، تعداد خطوطی که برای جا دادن متن در maxWidth لازم است را برمی‌گرداند */
  private countWrappedLines(text: string, maxWidth: number, font: string): number {
    const words = (text ?? '').split(' ').filter((w) => w.length > 0);
    if (words.length === 0) return 1;

    const spaceWidth = this.measureTextWidth(' ', font);
    let lines = 1;
    let currentLineWidth = 0;

    for (const word of words) {
      const wordWidth = this.measureTextWidth(word, font);
      if (currentLineWidth === 0) {
        currentLineWidth = wordWidth;
      } else if (currentLineWidth + spaceWidth + wordWidth <= maxWidth) {
        currentLineWidth += spaceWidth + wordWidth;
      } else {
        lines++;
        currentLineWidth = wordWidth;
      }
    }
    return lines;
  }

  /**
   * تصمیم می‌گیرد متن یک سلول treemap چطور نمایش داده شود:
   * 1) اگر در یک خط جا می‌شود -> همان حالت افقی، بدون چرخش
   * 2) وگرنه اگر با شکستن خط بین کلمات (بدون شکستن خودِ کلمه) در ارتفاع سلول جا می‌شود -> wrap افقی
   * 3) وگرنه اگر با چرخش ۹۰ درجه (عمودی) در یک خط جا می‌شود -> چرخش بدون wrap
   * 4) وگرنه اگر با چرخش + wrap (باز هم بدون شکستن کلمه) جا می‌شود -> چرخش با wrap
   * 5) در غیر این صورت -> truncate با سه‌نقطه، در جهتی که فضای بیشتری دارد
   *
   * نکته مهم: wrap فقط زمانی انتخاب می‌شود که پهن‌ترین کلمه‌ی متن به‌تنهایی
   * در عرض موجود جا شود؛ در غیر این صورت amCharts مجبور می‌شد خودِ کلمه را
   * از وسط بشکند یا از قاب بزند بیرون، پس مستقیم می‌رویم سراغ truncate.
   */
  private applyLabelFit(
    label: am5.Label,
    rawText: string,
    availW: number,
    availH: number,
  ) {
    const fontSize = (label.get('fontSize') as number) || 12;
    const fontFamily = (label.get('fontFamily') as string) || 'Arial';
    const font = `${fontSize}px ${fontFamily}`;
    // فاصله خط کمی سخاوتمندانه‌تر گرفته شده چون فونت‌های فارسی معمولاً
    // دندانه/اعراب بیشتری نسبت به لاتین دارند و فضای عمودی بیشتری لازم دارند
    const lineHeight = fontSize * 1.35;
    // یک مقدار حاشیه‌ی اطمینان کوچک، چون اندازه‌گیری کلمه‌به‌کلمه با canvas
    // ممکن است کمی با عرض واقعی رندرشده در amCharts تفاوت داشته باشد
    const safety = 2;

    if (availW <= 0 || availH <= 0) {
      label.set('forceHidden', true);
      return;
    }
    label.set('forceHidden', false);

    const singleLineWidth = this.measureTextWidth(rawText, font);
    const longestWord = this.longestWordWidth(rawText, font);

    // 1) تک‌خط افقی
    if (singleLineWidth <= availW - safety) {
      label.setAll({
        rotation: 0,
        oversizedBehavior: 'truncate',
        maxWidth: availW,
        maxHeight: availH,
        textAlign: 'center',
      });
      return;
    }

    // 2) wrap افقی - فقط اگر پهن‌ترین کلمه هم در عرض جا شود
    if (longestWord <= availW - safety) {
      const linesH = this.countWrappedLines(rawText, availW - safety, font);
      if (linesH * lineHeight <= availH) {
        label.setAll({
          rotation: 0,
          oversizedBehavior: 'wrap-no-break',
          maxWidth: availW,
          maxHeight: availH,
          textAlign: 'center',
        });
        return;
      }
    }

    // 3) چرخش عمودی، تک‌خط (عرض موجود بعد از چرخش = ارتفاع سلول)
    if (singleLineWidth <= availH - safety) {
      label.setAll({
        rotation: -90,
        oversizedBehavior: 'truncate',
        maxWidth: availH,
        maxHeight: availW,
        textAlign: 'center',
      });
      return;
    }

    // 4) چرخش عمودی + wrap - باز هم فقط اگر پهن‌ترین کلمه در ارتفاع (که بعد چرخش عرض می‌شود) جا شود
    if (longestWord <= availH - safety) {
      const linesV = this.countWrappedLines(rawText, availH - safety, font);
      if (linesV * lineHeight <= availW) {
        label.setAll({
          rotation: -90,
          oversizedBehavior: 'wrap-no-break',
          maxWidth: availH,
          maxHeight: availW,
          textAlign: 'center',
        });
        return;
      }
    }

    // 5) هیچ‌کدام جا نشد -> truncate با سه‌نقطه در جهتی که فضای بیشتری دارد
    const useRotation = availH > availW;
    label.setAll({
      rotation: useRotation ? -90 : 0,
      oversizedBehavior: 'truncate',
      maxWidth: useRotation ? availH : availW,
      maxHeight: useRotation ? availW : availH,
      textAlign: 'center',
    });
  }

  // -------------------------------------------------------------------------

  renderChart() {
    let level = this.config.chartConfig.find(
      (c) => c.id == this.config.chartConfigId,
    ).configLevel;
    let config = JSON.parse(
      this.config.chartConfig.find((c) => c.id == this.config.chartConfigId)
        .configJson,
    );
    this.configLevelBackGroundColor = this.config.chartConfig[0].backGroundColor
      ? this.config.chartConfig[0].backGroundColor
      : '#FFF';

    this.data = this.transformDataForChart(
      this.data,
      config.categoryField,
      config.valueField,
      config.valueZField,
    );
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

    let container = this.root.container.children.push(
      am5.Container.new(this.root, {
        width: am5.percent(100),
        height: am5.percent(100),
        layout: this.root.verticalLayout,
      }),
    );

    const tooltipFields = [config.categoryField, config.valueField];
    if (config.valueZField) {
      tooltipFields.push(config.valueZField);
    }
    const tooltipTemplate = tooltipFields.map((f) => `{${f}}`).join('_');
    let series = container.children.push(
      am5hierarchy.Treemap.new(this.root, {
        singleBranchOnly: false,
        downDepth: 1,
        upDepth: -1,
        initialDepth: 1,
        topDepth: 1,
        valueField: config.valueField,
        categoryField: config.categoryField,
        childDataField: 'children',
        nodePaddingOuter: 0,
        nodePaddingInner: 0,
               tooltip: am5.Tooltip.new(this.root, {
                labelText: tooltipTemplate,
              }),
        
      }),
    );
const lableFields = [config.categoryField, config.valueField];
const labelTemplate = lableFields.map((f) => `{${f}}`).join('_');
    series.labels.template.setAll({
      text: labelTemplate,
      populateText: true,
      centerX: am5.p50,
      centerY: am5.p50,
      paddingLeft: 4,
      paddingRight: 4,
      paddingTop: 2,
      paddingBottom: 2,
      textAlign: 'center',
      oversizedBehavior: 'truncate',
      fontSize: 12,
    });


    series.rectangles.template.events.on('boundschanged', (ev) => {
      const rectangle = ev.target;
      const dataItem: any = rectangle.dataItem;
      if (!dataItem) return;

      const label = dataItem.get('label');
      if (!label) return;

      const padding = 8; // مجموع padding افقی/عمودی لیبل
      const width = rectangle.width();
      const height = rectangle.height();

      const rawText = (dataItem.get('category') ?? '').toString();

      this.applyLabelFit(
        label,
        rawText,
        Math.max(width - padding, 0),
        Math.max(height - padding, 0),
      );
    });

    series.rectangles.template.events.on('click', (e) => {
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

    series.data.setAll([this.data]);

    series.appear(1000, 100);
  }
}