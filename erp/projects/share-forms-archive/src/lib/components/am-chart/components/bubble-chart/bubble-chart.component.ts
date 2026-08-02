import {  Component,  AfterViewInit,  OnDestroy,  Input,  OnChanges,  SimpleChanges,} from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import * as am5xy from '@amcharts/amcharts5/xy';

@Component({
  selector: 'bubble-chart',
  templateUrl: './bubble-chart.component.html',
  standalone:false
})
export class BubbleChartComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null;

  @Input() data: any;
  title: any;
configLevelBackGroundColor:any='#fff';
  private root!: am5.Root;

  constructor() {}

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

  renderChart() {
   let level = this.config.chartConfig.find(c => c.id == this.config.chartConfigId).configLevel;
      this.title = this.config.chartConfig[level].title;
      let config = JSON.parse(this.config.chartConfig.find(c => c.id == this.config.chartConfigId).configJson);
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

  var chart = this.root.container.children.push(am5xy.XYChart.new(this.root, {
  panX: true,
  panY: true,
  wheelY: "zoomXY",
  pinchZoomX:true,
  pinchZoomY:true
}));
chart.get("colors").set("step", 2);
var xAxis = chart.xAxes.push(am5xy.ValueAxis.new(this.root, {
  renderer: am5xy.AxisRendererX.new(this.root, { minGridDistance: 50 }),
  tooltip: am5.Tooltip.new(this.root, {})
}));
 xAxis.get("renderer").labels.template.setAll({
    fontFamily: "IRANSansFaNum",
    fontSize: 12
  });
var yAxis = chart.yAxes.push(am5xy.ValueAxis.new(this.root, {
  renderer: am5xy.AxisRendererY.new(this.root, {}),
  tooltip: am5.Tooltip.new(this.root, {})
}));
  yAxis.get("renderer").labels.template.setAll({
    fontFamily: "IRANSansFaNum",
    fontSize: 12
  });
var series0 = chart.series.push(am5xy.LineSeries.new(this.root, {
  calculateAggregates: true,
  xAxis: xAxis,
  yAxis: yAxis,
 valueYField: config.valueField,
  valueXField: config.categoryField,
   valueField: config.valueZField,
  tooltip: am5.Tooltip.new(this.root, {
    labelText: `${config.categoryField}: {valueX}, ${config.valueField}: {valueY}, ${config.valueZField} : {value}`,
  })
}));
var circleTemplate = am5.Template.new({}) as any;
series0.bullets.push(()=> {
  var graphics = am5.Circle.new(this.root, {
    fill: series0.get("fill"),
  }, circleTemplate);
  return am5.Bullet.new(this.root, {
    sprite: graphics
  });
});

series0.set("heatRules", [{
  target: circleTemplate,
  min: 3,
  max: 100,
  dataField: `value`,
  key: "radius"
}]);
// var series1 = chart.series.push(am5xy.LineSeries.new(this.root, {
//   calculateAggregates: true,
//   xAxis: xAxis,
//   yAxis: yAxis,
//   valueYField: "y2",
//   valueXField: "x2",
//   valueField: "value",
//   tooltip: am5.Tooltip.new(this.root, {
//     labelText: "x: {valueX}, y: {valueY}, value: {value}"
//   })
// }));
// var starTemplate = am5.Template.new({}) as any;
// series1.bullets.push(()=> {
//   var graphics = am5.Star.new(this.root, {
//     fill: series1.get("fill"),
//     spikes: 8,
//     innerRadius: am5.percent(70),
//   }, starTemplate);
//   return am5.Bullet.new(this.root, {
//     sprite: graphics
//   });
// });
// series1.set("heatRules", [{
//   target: starTemplate,
//   min: 3,
//   max: 50,
//   dataField: "value",
//   key: "radius"
// }]);
series0.strokes.template.set("strokeOpacity", 0);
//series1.strokes.template.set("strokeOpacity", 0);
chart.set("cursor", am5xy.XYCursor.new(this.root, {
  xAxis: xAxis,
  yAxis: yAxis,
  snapToSeries: [series0]
}));
chart.set("scrollbarX", am5.Scrollbar.new(this.root, {
  orientation: "horizontal"
}));

chart.set("scrollbarY", am5.Scrollbar.new(this.root, {
  orientation: "vertical"
}));
// var data = [{
//   "y": 10,
//   "x": 14,
//   "value": 59,
//   "y2": -5,
//   "x2": -3,
//   "value2": 44
// }, {
//   "y": 5,
//   "x": 3,
//   "value": 50,
//   "y2": -15,
//   "x2": -8,
//   "value2": 12
// }, {
//   "y": -10,
//   "x": 8,
//   "value": 19,
//   "y2": -4,
//   "x2": 6,
//   "value2": 35
// }, {
//   "y": -6,
//   "x": 5,
//   "value": 65,
//   "y2": -5,
//   "x2": -6,
//   "value2": 168
// }, {
//   "y": 15,
//   "x": -4,
//   "value": 92,
//   "y2": -10,
//   "x2": -8,
//   "value2": 102
// }, {
//   "y": 13,
//   "x": 1,
//   "value": 8,
//   "y2": -2,
//   "x2": 0,
//   "value2": 41
// }, {
//   "y": 1,
//   "x": 6,
//   "value": 35,
//   "y2": 0,
//   "x2": -3,
//   "value2": 16
// }]

series0.data.setAll(this.data);
//series1.data.setAll(data);


// Make stuff animate on load
// https://www.amcharts.com/docs/v5/concepts/animations/
series0.appear(1000);
//series1.appear(1000);

chart.appear(1000, 100);


  }
}
