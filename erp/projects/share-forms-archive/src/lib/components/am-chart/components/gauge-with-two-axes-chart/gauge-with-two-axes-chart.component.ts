import {
  Component,
  AfterViewInit,
  OnDestroy,
  Input,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import * as am5 from '@amcharts/amcharts5';
import * as am5xy from '@amcharts/amcharts5/xy';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import * as am5radar from '@amcharts/amcharts5/radar';

// Component declaration
@Component({
  selector: 'gauge-with-two-axes-chart',
  templateUrl: './gauge-with-two-axes-chart.component.html',
  standalone:false
})
export class GaugeWithTwoAxesChartComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() config: any = null; // Input property for configuration
  @Input() data: any; // Input property for data
  title:any;
  // Variable to store the color for the numbers and tick bars
  numberColor: am5.Color = am5.color('#FF0000'); // Default color set to red
configLevelBackGroundColor:any='#fff';

  private root!: am5.Root; // Variable to store the amCharts root element

  constructor() {}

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

  // Function to render the chart
  renderChart() {
    let config = JSON.parse(this.config.chartConfig.find(c => c.id == this.config.chartConfigId).configJson);
    let level = this.config.chartConfig.find(c => c.id == this.config.chartConfigId).configLevel;
    this.title = this.config.chartConfig[level].title;
    this.root = am5.Root.new(`chartdiv-${this.config.id}`);
    this.root._logo.dispose(); // Initialize amCharts root
    this.root.setThemes([am5themes_Animated.new(this.root)]); // Set chart theme
      this.configLevelBackGroundColor=this.config.chartConfig[level].backGroundColor?this.config.chartConfig[level].backGroundColor:'#FFF';

    // Create radar chart
    let chart = this.root.container.children.push(
      am5radar.RadarChart.new(this.root, {
        startAngle: 180,
        endAngle: 360,
        radius: am5.percent(70),
        layout: this.root.verticalLayout,
      })
    );

    let colors = am5.ColorSet.new(this.root, { step: 2 }); // Color set for the chart

    // Get the first pointer's color
    let firstPointerColor = colors.next();

    // Use the numberColor variable to set the tick bar and number colors
    this.numberColor = firstPointerColor; // Set color for numbers and tick bars

    // Create a single axis
    let axisRenderer = am5radar.AxisRendererCircular.new(this.root, {
      stroke: am5.color(0x888888),
      strokeWidth: 2,
      minGridDistance: 30, // Minimum grid distance
    });
    axisRenderer.grid.template.setAll({ forceHidden: true }); // Hide grid lines
    axisRenderer.ticks.template.setAll({
      stroke: this.numberColor,
      visible: true,
      length: 10, // Length of the ticks
      strokeWidth: 2, // Width of the ticks
    });
    axisRenderer.labels.template.setAll({
      radius: 25,
      paddingTop: 5,
      fontSize: 12,
      fontFamily: 'IRANSansFaNum' ,
      fill: this.numberColor, // Color of the labels
    });

    // Create xAxis using the renderer
    let xAxis = chart.xAxes.push(
      am5xy.ValueAxis.new(this.root, {
        min: 0,
        max: 100, // Adjust max value to cover the range needed for all pointers
        strictMinMax: true,
        renderer: axisRenderer,
      })
    );

    // Function to create pointers
    const createPointer = (value, color) => {
      let axisDataItem = xAxis.makeDataItem({ value: value }); // Create data item for the pointer
      let clockHand = am5radar.ClockHand.new(this.root, {
        pinRadius: 10,
        radius: am5.percent(98),
        bottomWidth: 10,
      });
      clockHand.pin.setAll({ fill: color }); // Set pin color
      clockHand.hand.setAll({ fill: color }); // Set hand color

      axisDataItem.set(
        'bullet',
        am5xy.AxisBullet.new(this.root, { sprite: clockHand }) // Attach clock hand to the axis
      );

      xAxis.createAxisRange(axisDataItem); // Add the pointer to the axis
      axisDataItem.get('grid').set('forceHidden', true); // Hide the grid line for the pointer
      axisDataItem.get('tick').set('forceHidden', true); // Hide the tick mark for the pointer

      return { value, color }; // Return pointer details
    };

    // Create three pointers
    
    let value1 = createPointer((this.config.data[0][config.valueField]).toFixed(2), firstPointerColor); // First pointer color.
    let value2;
    if(this.config.data[0][config.valueXField]){
      value2= createPointer((this.config.data[0][config.valueXField]).toFixed(2), colors.next());

    }
    let value3;
    if(this.config.data[0][config.valueZField]){
       value3 = createPointer((this.config.data[0][config.valueZField]).toFixed(2), colors.next());
    }

    // Container for labels
    let labelContainer = chart.children.push(
      am5.Container.new(this.root, {
        layout: this.root.horizontalLayout,
        centerX: am5.percent(50),
        x: am5.percent(50),
        y: am5.percent(90),
      })
    );

    // Function to create a label
    const createLabel = (text, color) => {
      return am5.Label.new(this.root, {
        text: text,
        fill: am5.color(0xffffff),
        background: am5.RoundedRectangle.new(this.root, { fill: color }),
        fontSize:this.config.rowSpan>3?14: 10,
        paddingTop: 5,
        paddingRight: 10,
        paddingBottom: 5,
        paddingLeft: 10,
        marginRight: 10,
        maxWidth: 100, // Ensure label fits within width
        textAlign: 'center', // Center the text
      });
    };

    // Add labels to the label container
    labelContainer.children.push(
      createLabel(`${config.valueField}: ${value1.value}`, value1.color)
    );
    if(value2){
      labelContainer.children.push(
        createLabel(`${config.valueXField}: ${value2.value}`, value2.color)
      );
    }
  
    if(value3){
      labelContainer.children.push(
        createLabel(`${config.valueZField}: ${value3.value} `, value3.color)
      );

    }

    chart.bulletsContainer.set('mask', undefined); // Ensure bullets are not masked
  }
}
