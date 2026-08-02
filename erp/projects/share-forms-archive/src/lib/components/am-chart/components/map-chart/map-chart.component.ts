import { Component, Input, OnDestroy, OnInit } from "@angular/core";
import * as am5 from "@amcharts/amcharts5";
import * as am5map from "@amcharts/amcharts5/map";
import iranGeoData from "@amcharts/amcharts5-geodata/iranHigh";
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
@Component({
    selector: 'map-chart',
    templateUrl: './map-chart.component.html',
  standalone:false
})
export class MapChartComponent implements OnInit,OnDestroy {
    @Input() config: any;
    @Input() data: any;
configLevelBackGroundColor:any='#fff';

    caption :string = '';
    title:any;
     private root!: am5.Root;
    constructor() { 
     
    }

    ngOnInit(): void {
    
        setTimeout(() => {
            this.renderChart();
        }, 500);
    }
      // Function to render the chart
  renderChart() {

    let level = this.config.chartConfig.find(c => c.id == this.config.chartConfigId).configLevel;
    this.title = this.config.chartConfig[level].title;
    var valueField=JSON.parse(this.config.chartConfig[0].configJson).valueField;
    var categoryField=JSON.parse(this.config.chartConfig[0].configJson).categoryField;
    var dataLoc=[];
    this.data.forEach(el => {
        if(el[valueField]){
            var split= el[valueField].split(",");
            var obj={
                Title:(el[categoryField]||"test"),
                Longitude:parseFloat(split[1]),
                Latitude:parseFloat(split[0]),
            }
            dataLoc.push(obj);           
        }
    });
        this.root = am5.Root.new(`chartdiv-${this.config.id}`);
        this.root._logo.dispose(); // Initialize amCharts root
        this.root.setThemes([am5themes_Animated.new(this.root)]); // Set chart theme

          // Create chart
          var chart = this.root.container.children.push(am5map.MapChart.new(this.root, {
            projection: am5map.geoMercator()
        }));
         // Create polygon series
         const polygonSeries: any = chart.series.push(am5map.MapPolygonSeries.new(this.root, {
            geoJSON: iranGeoData
        }));
        polygonSeries.mapPolygons.template.setAll({
            tooltipText: "{name}",
            interactive: true,
        });
        polygonSeries.mapPolygons.template.states.create("hover", {
            fill: am5.color(0x6771dc)
        });
      
        var pointServer=dataLoc;
              // Group points by province
            var clusters = {};
            pointServer.forEach(function (point) {
                var province = point.Title;
                if (!clusters[province]) {
                    clusters[province] = { count: 0, coordinates: [0, 0] };
                }
                clusters[province].count++;
                clusters[province].coordinates[0] += point.Longitude;
                clusters[province].coordinates[1] += point.Latitude;
            });
                // Create points (clusters) series
                var index = 0;
                var pointSeries = chart.series.push(am5map.MapPointSeries.new(this.root, {}));
                pointSeries.bullets.push( (dataItem)=> {
                    var container = am5.Container.new(this.root, {});
                    var circle = am5.Circle.new(this.root, {
                        radius: 5,
                        tooltipText: pointServer[index].Title,
                        fill: am5.color(0x00ff00)
                    });
                    var label = am5.Label.new(this.root, {
                        text: pointServer[index].Title,
                        centerX: am5.p50,
                        centerY: am5.p50,
                        fill: am5.color(0x000000)
                    });
                    container.children.push(circle);
                    container.children.push(label);
                    index++;
                    return am5.Bullet.new(this.root, {
                        sprite: container
                    });
                });
                var clusterData = [];
                for (var province in clusters) {
                    var cluster = clusters[province];
                   // console.log(cluster.count)
                    clusterData.push({
                        geometry: {
                            type: "Point",
                            coordinates: [cluster.coordinates[0] / cluster.count, cluster.coordinates[1] / cluster.count]
                        },
                        title: province,
                        count: cluster.count
                    });
                }
                pointSeries.data.setAll(clusterData);
                // pointSeries.events.on("click", function (ev) {
                //     console.log(ev.target._pei);
                //       
                //     console.log(ev);
                //     var dataItem = ev.target._data._values[0].title;
                //     var title = dataItem;
                //     alert(title);
                // });

  }
    ngOnDestroy(): void {
        if (this.root) {
          this.root.dispose(); 
        }
      }

}
