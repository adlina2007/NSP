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
import am5themes_Micro from '@amcharts/amcharts5/themes/Micro';

interface SparklineRow {
  ticker: string;
  change: number;
  positive: boolean;
  data: { idx: number; value: number }[];
}

@Component({
  selector: 'micro-charts-sparklines',
  templateUrl: './micro-charts-sparklines.component.html',
  styleUrls: ['./micro-charts-sparklines.component.scss'],
  standalone: false,
})
export class MicroChartsSparklinesComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null;

  @Input() data: any;
  @Output() dataItemClick = new EventEmitter<any>();

  private rootsMap: Map<string, am5.Root> = new Map();
  title: any;
  configLevelBackGroundColor: any = '#fff';

  rows: SparklineRow[] = [];

  private positiveColor = am5.color(0x50b300);
  private negativeColor = am5.color(0xb30000);

  constructor() {}

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['data']?.currentValue) {
      if (this.config?.isModal) {
        setTimeout(() => {
          this.renderChart();
        }, 3500);
      } else {
        this.renderChart();
      }
    }
  }

  ngAfterViewInit(): void {
  }

  trackByIndex(index: number): number {
    return index;
  }

  ngOnDestroy(): void {
    this.rootsMap.forEach((root) => root.dispose());
    this.rootsMap.clear();
  }

  renderChart() {
    const level = this.config.chartConfig.find(
      (c) => c.id == this.config.chartConfigId,
    ).configLevel;
    this.title = this.config.chartConfig[level].title;
this.data=this.data.reverse();
    const config = JSON.parse(
      this.config.chartConfig.find((c) => c.id == this.config.chartConfigId)
        .configJson,
    );
    this.configLevelBackGroundColor = this.config.chartConfig[level]
      .backGroundColor
      ? this.config.chartConfig[level].backGroundColor
      : '#FFF';

    const categoryField = config.categoryField;
    const valueField = config.valueField;

    this.rootsMap.forEach((root) => root.dispose());
    this.rootsMap.clear();

    if (!this.data || !this.data.length) {
      this.rows = [];
      return;
    }
    const groups = new Map<string, any[]>();
    this.data.forEach((item: any) => {
      const key = item[categoryField];
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(item);
    });

    this.rows = Array.from(groups.entries()).map(([ticker, items]) => {
       
      const seriesData = items.map((it, idx) => ({
        idx,
        value: it[valueField],
      }));
      const firstValue = seriesData[0]?.value;
      const lastValue = seriesData[seriesData.length - 1]?.value;
      const change =
        firstValue && firstValue !== 0
          ? Math.round((lastValue / firstValue - 1) * 1000) / 10
          : 0;
      return { ticker, change, positive: change >= 0, data: seriesData };
    });


    setTimeout(() => {
      this.rows.forEach((row, index) => {
        this.createValueChart(
          `chartdiv-${this.config.id}-${index}`,
          row.data,
          row.positive,
        );
      });
    });
  }

  private createValueChart(
    divId: string,
    data: { idx: number; value: number }[],
    positive: boolean,
  ): void {
    let root: am5.Root;
    try {
      root = am5.Root.new(divId);
    } catch (error) {
      const element = document.getElementById(divId);
      if (element) {
        element.innerHTML = '';
        const oldRoot = this.rootsMap.get(divId);
        if (oldRoot) oldRoot.dispose();
        this.createValueChart(divId, data, positive);
      } else {
        window.setTimeout(() => this.createValueChart(divId, data, positive), 500);
      }
      return;
    }

    this.rootsMap.set(divId, root);
    (root as any)._logo?.dispose?.();
    root.setThemes([am5themes_Micro.new(root)]);

    const chart = root.container.children.push(
      am5xy.XYChart.new(root, {
        panX: false,
        panY: false,
        wheelX: 'none',
        wheelY: 'none',
      }),
    );

    chart.plotContainer.set('wheelable', false);
    chart.zoomOutButton.set('forceHidden', true);

    const xAxis = chart.xAxes.push(
      am5xy.ValueAxis.new(root, {
        maxDeviation: 0,
        renderer: am5xy.AxisRendererX.new(root, {}),
      }),
    );

    const yAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(root, {
        strictMinMax: true,
        extraMax: 0.02,
        extraMin: 0.02,
        renderer: am5xy.AxisRendererY.new(root, {}),
      }),
    );

    const series = chart.series.push(
      am5xy.LineSeries.new(root, {
        xAxis,
        yAxis,
        valueXField: 'idx',
        valueYField: 'value',
        stroke: positive ? this.positiveColor : this.negativeColor,
      }),
    );

    series.strokes.template.setAll({ strokeWidth: 2 });
    series.data.setAll(data);

    series.events.on('click', (e) => {
      this.dataItemClick.emit({
        widget: this.config,
        selectedData: e.target.dataItem?.dataContext,
      });
    });
  }
}