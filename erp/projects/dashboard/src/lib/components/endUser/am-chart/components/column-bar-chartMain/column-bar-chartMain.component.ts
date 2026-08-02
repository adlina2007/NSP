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
import { IWidgetsModel } from '../../../../../models/data.model';
import { forEach, random } from 'mathjs';
import { NumberAbbreviationPipe } from 'common-modules';
import { WidgetHttpService } from 'shareFormsArchive';

@Component({
  selector: 'column-bar-chartMain',
  templateUrl: './column-bar-chartMain.component.html',
  standalone: false,
})
export class ColumnBarChartMainComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: IWidgetsModel = null;
  @Input() data: any;
  title: any;
  @Output() dataItemClick = new EventEmitter<any>();
configLevelBackGroundColor:any='#fff';

  private root!: am5.Root;

  constructor(
    private _widget: WidgetHttpService,
    private _numberAbbreviationPipe: NumberAbbreviationPipe
  ) {}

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

renderChart() {
  let level = this.config.chartConfig.find(
    (c) => c.id == this.config.chartConfigId
  ).configLevel;
  this.title = this.config.chartConfig[level].title;
  let mainConfig = JSON.parse(
    this.config.chartConfig.find((c) => c.id == this.config.chartConfigId)
      .configJson
  );
      this.configLevelBackGroundColor=this.config.chartConfig[level].backGroundColor?this.config.chartConfig[level].backGroundColor:'#FFF';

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
      panX: true,
      panY: true,
      wheelX: 'panX',
      wheelY: 'zoomX',
      pinchZoomX: true,
      paddingLeft: 1,
      paddingRight: 1,
    })
  );

  let cursor = chart.set('cursor', am5xy.XYCursor.new(this.root, {}));
  cursor.lineY.set('visible', false);

  let xRenderer = am5xy.AxisRendererX.new(this.root, {
    minGridDistance: 30,
    minorGridEnabled: true,
  });

  xRenderer.labels.template.setAll({
    rotation: -90,
    centerY: am5.p50,
    centerX: am5.p100,
    paddingRight: 15,
      fontFamily: 'IRANSansFaNum' 

  });

  xRenderer.grid.template.setAll({
    location: 1,
  });

  let xAxis = chart.xAxes.push(
    am5xy.CategoryAxis.new(this.root, {
      maxDeviation: 0.3,
      categoryField: mainConfig.categoryField,
      renderer: xRenderer,
      tooltip: am5.Tooltip.new(this.root, {}),
    })
  );

  let yRenderer = am5xy.AxisRendererY.new(this.root, {
    strokeOpacity: 0.1,
  });

  let yAxis = chart.yAxes.push(
    am5xy.ValueAxis.new(this.root, {
      maxDeviation: 0.3,
      renderer: yRenderer,
    })
  );

  xAxis.get('renderer').labels.template.setAll({
    fill: am5.color('#292D32'),
    fontSize: '0.86rem',
    maxHeight: 70,
    oversizedBehavior: `${mainConfig.showDetail ? 'none' : 'truncate'}`,
    textAlign: 'center',
    direction: 'rtl',
      fontFamily: 'IRANSansFaNum' 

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
  
  for (let i = 0; i < this.config.chartConfig.length; i++) {
    let config = JSON.parse(this.config.chartConfig[i].configJson);
    let categoryField = config.categoryField;
    
    if (this.data) {
      let currentData: any[] = [];
      
      if (this.config.chartConfig.length === 1 || !Array.isArray(this.data[i])) {
        currentData = Array.isArray(this.data) ? this.data : [];
      } else {
        currentData = Array.isArray(this.data[i]) ? this.data[i] : [];
      }
      
      allSeriesData.push({
        data: currentData,
        config: config,
        categoryField: categoryField,
        valueField: config.valueField,
        index: i
      });
      
      currentData.forEach(item => {
        if (item && item[categoryField]) {
          allCategories.add(item[categoryField]);
        }
      });
    }
  }
  
  let baseData = Array.from(allCategories).map(category => ({
    [mainConfig.categoryField]: category
  }));
  
  xAxis.data.setAll(baseData);

  for (let i = 0; i < this.config.chartConfig.length; i++) {
    let chartConfigItem = this.config.chartConfig[i];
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
      })
    );
    
    series.columns.template.events.on('click', (e) => {
      let selectedData = e.target.dataItem.dataContext;
      this.dataItemClick.emit({
        widget: this.config,
        selectedData: selectedData,
        config: config
      });
    });
    
    series.set("fill", am5.color(config.color));
    series.set("stroke", am5.color(config.color));
    
    if (config.showValueOnBar !== false) {
      series.bullets.push(() => {
        const label = am5.Label.new(this.root, {
          text: '{valueY}',
          centerY: am5.p100,
          centerX: am5.p50,
          populateText: true,
          fontSize: '14px',
          fontFamily: 'IRANSansFaNum'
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
      if (this.config.chartConfig.length === 1 || !Array.isArray(this.data[i])) {
        sourceData = Array.isArray(this.data) ? this.data : [];
      } else {
        sourceData = Array.isArray(this.data[i]) ? this.data[i] : [];
      }
    }
    
    let sourceDataMap = new Map();
    sourceData.forEach(item => {
      if (item && item[categoryField]) {
        sourceDataMap.set(item[categoryField], item);
      }
    });
    
    baseData.forEach(baseItem => {
      const category = baseItem[mainConfig.categoryField];
      const sourceItem = sourceDataMap.get(category);
      
      if (sourceItem) {
        seriesData.push({
          ...baseItem,
          ...sourceItem
        });
      } else if(this.config.chartConfig[0].showDiffrent) {
        seriesData.push({
          ...baseItem,
          [config.valueField]: 0,
          [categoryField]: category
        });
      }
    });
    
    series.data.setAll(seriesData);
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

  const chartConfigLength = this.config.chartConfig ? this.config.chartConfig.length : 0;
  
  if (chartConfigLength === 2 && this.data&&this.config.chartConfig[0].showDiffrent) {
    let config1 = JSON.parse(this.config.chartConfig[0].configJson);
    let config2 = JSON.parse(this.config.chartConfig[1].configJson);
    
    let series1Name = this.config.chartConfig[0].title;
    let series2Name = this.config.chartConfig[1].title;
    let categoryField = config1.categoryField || config2.categoryField || mainConfig.categoryField;
    
    let series1 = chart.series.values[0];
    let series2 = chart.series.values[1];
    
    if (series1 && series2) {
      let series1Data = series1.data.values || [];
      let series2Data = series2.data.values || [];
      
      let differenceData = [];
      
      baseData.forEach(baseItem => {
        const category = baseItem[mainConfig.categoryField];
        
        let item1 = series1Data.find(item => item && item[categoryField] === category);
        let item2 = series2Data.find(item => item && item[categoryField] === category);
        
        let value1 = item1 ? (item1[config1.valueField] || 0) : 0;
        let value2 = item2 ? (item2[config2.valueField] || 0) : 0;
        
        let difference = value1 - value2;
        let percentage = 0;
        
       
        if (value1 !== 0) {
          percentage = (value2 / Math.abs(value1)) * 100;
        } else if (value1 !== 0) {
          percentage = 100; 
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
          displayPercentage: percentage
        };
        
        differenceData.push(diffItem);
      });
      
      if (differenceData.length > 0) {
        let differenceSeries = chart.series.push(
          am5xy.ColumnSeries.new(this.root, {
            name: 'تغییر',
            xAxis: xAxis,
            yAxis: yAxis,
            valueYField: 'difference', 
            categoryXField: categoryField,
            clustered: true,
            tooltip: am5.Tooltip.new(this.root, {
              labelText: `{series1Name}: {value1}\n{series2Name}: {value2}\nاختلاف: {actualDifference}\nدرصد تغییر: {percentage.formatNumber("#.##")}%`
            }),
          })
        );
        
        differenceSeries.columns.template.setAll({
          tooltipText: `{series1Name}: {value1}\n{series2Name}: {value2}\nاختلاف: {actualDifference}\nدرصد تغییر: {percentage.formatNumber("#.##")}%`,
          fill: am5.color('#FF6B6B'),
          stroke: am5.color('#FF6B6B'),
          cornerRadiusTL: 5,
          cornerRadiusTR: 5,
          strokeOpacity: 0,
        });
        
        type DifferenceDataItem = {
          isPositive: boolean;
          difference: number;
          actualDifference: number;
          percentage: number;
          value1: number;
          value2: number;
          series1Name: string;
          series2Name: string;
          displayPercentage: number;
        };
        
        // تنظیم رنگ
        differenceSeries.columns.template.adapters.add('fill', (fill, target) => {
          let dataItem = target.dataItem;
          if (dataItem) {
            let context = dataItem.dataContext as DifferenceDataItem;
            if (context && typeof context.isPositive === 'boolean') {
              return context.isPositive 
                ? am5.color('#4CAF50') 
                : am5.color('#FF6B6B'); 
            }
          }
          return fill;
        });
        
        differenceSeries.columns.template.adapters.add('stroke', (stroke, target) => {
          let dataItem = target.dataItem;
          if (dataItem) {
            let context = dataItem.dataContext as DifferenceDataItem;
            if (context && typeof context.isPositive === 'boolean') {
              return context.isPositive 
                ? am5.color('#4CAF50') 
                : am5.color('#FF6B6B');
            }
          }
          return stroke;
        });
        
        
        differenceSeries.bullets.push(() => {
          const label = am5.Label.new(this.root, {
            text: '',
            centerY: am5.p100,
            centerX: am5.p50,
            populateText: false, 
            fontSize: '14px',
            fontFamily: 'IRANSansFaNum',
            fill: am5.color('#000000')
          });
          
          label.adapters.add('text', (text, target) => {
            const dataItem = target.dataItem as any;
            if (dataItem) {
              const context = dataItem.dataContext as DifferenceDataItem;
              if (context && context.percentage !== undefined) {
                
                let formattedPercentage: string;
                
                if (Math.abs(context.percentage) < 0.1 && context.percentage !== 0) {
                 
                  formattedPercentage = context.percentage.toExponential(2);
                } else if (Math.abs(context.percentage) >= 1000) {
               
                  formattedPercentage = context.percentage.toFixed(0);
                } else if (Math.abs(context.percentage) >= 100) {
                  
                  formattedPercentage = context.percentage.toFixed(1);
                } else {
                  
                  formattedPercentage = context.percentage.toFixed(2);
                }

                formattedPercentage = formattedPercentage.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.$/, '');
                
                return formattedPercentage + '%';
              }
            }
            return text;
          });
          
          return am5.Bullet.new(this.root, {
            locationY: 1.0,
            sprite: label,
          });
        });
        
     
        differenceSeries.columns.template.setAll({
          dx: 0, 
          dy: 0, 
        });
        
        
        differenceSeries.columns.template.setAll({
          width: am5.percent(70) 
        });
        
        differenceSeries.data.setAll(differenceData);
        differenceSeries.appear(100);
      }
    }
  }

  let showDetailConfig = this.config.chartConfig.find(c => 
    JSON.parse(c.configJson).showDetail
  );

  if (showDetailConfig) {
    let legend = chart.children.push(
      am5.Legend.new(this.root, {
        centerX: am5.p50,
        x: am5.p50,
        y: am5.p100,
        centerY: am5.p100,
        layout: am5.GridLayout.new(this.root, {
          maxColumns: 3,
        })
      })
    );

    legend.data.setAll(chart.series.values);

    legend.labels.template.setAll({
      fontSize: '0.86rem',
      fill: am5.color('#292D32')
    });

    legend.markers.template.setAll({
      width: 20,
      height: 10
    });

    chart.set("paddingBottom", 40);
  }

  chart.appear(100, 100);
}
}
