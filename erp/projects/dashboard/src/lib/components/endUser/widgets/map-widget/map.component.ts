import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  Input,
  SimpleChanges,
} from '@angular/core';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import Cluster from 'ol/source/Cluster';
import Style from 'ol/style/Style';
import CircleStyle from 'ol/style/Circle';
import Stroke from 'ol/style/Stroke';
import Fill from 'ol/style/Fill';
import Text from 'ol/style/Text';
import { Select } from 'ol/interaction';
import Polygon from 'ol/geom/Polygon';
import LineString from 'ol/geom/LineString';
import Geometry from 'ol/geom/Geometry';
import { Coordinate } from 'ol/coordinate';
import { fromLonLat } from 'ol/proj';

@Component({
  selector: 'gis-map-widget',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
  standalone: false,
})
export class MapWidgetComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('map', { static: true }) mapElement!: ElementRef;
  @Input() height: number = 200;
  @Input() Data: any[] = [];

  private map!: Map;
  private clusterSource!: Cluster;
  private clusterLayer!: VectorLayer<VectorSource>;
  private selectInteraction!: Select;
  private overlayLayer!: VectorLayer<VectorSource>;
  private detailSelectInteraction!: Select;

  private styleCache: { [key: number]: Style } = {};

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.initializeMap();
    this.setupClustering();
    this.setupSelection();
    this.setupDetailSelection();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['Data'] && this.Data?.length > 0) {
      this.addFeatures();
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.setTarget(undefined);
    }
  }

  private initializeMap(): void {
    this.map = new Map({
      target: this.mapElement.nativeElement,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
      ],
      view: new View({
        center: fromLonLat([51.3890, 35.6892]),
        zoom: 5,
      }),
    });
  }

  private setupClustering(): void {
    const source = new VectorSource();

    this.clusterSource = new Cluster({
      distance: 40,
      source: source,
    });

    this.clusterLayer = new VectorLayer({
      source: this.clusterSource,
      style: (feature) => this.getClusterStyle(feature as Feature<Geometry>),
    });

    this.map.addLayer(this.clusterLayer);
  }

  private getClusterStyle(feature: Feature<Geometry>): Style[] {
    const features = feature.get('features') as Feature<Geometry>[];
    const size = features ? features.length : 0;

    if (!this.styleCache[size]) {
      const color = size > 25 ? '192,0,0' : size > 8 ? '255,128,0' : '0,128,0';
      const radius = Math.max(8, Math.min(size * 0.75, 20));

      this.styleCache[size] = new Style({
        image: new CircleStyle({
          radius: radius,
          stroke: new Stroke({
            color: `rgba(${color},0.5)`,
            width: 15,
            lineDash: [0, (2 * Math.PI * radius) / 6],
            lineCap: 'butt' as any,
          }),
          fill: new Fill({
            color: `rgba(${color},1)`,
          }),
        }),
        text: new Text({
          text: size.toString(),
          fill: new Fill({
            color: '#fff',
          }),
        }),
      });
    }

    return [this.styleCache[size]];
  }

  private addFeatures(): void {
    const features: Feature[] = [];

    for (let i = 0; i < this.Data.length; i++) {
      const item = this.Data[i];
      
      if (!item.Longitude || !item.Latitude) {
        continue;
      }

      const coords = fromLonLat([
        parseFloat(item.Longitude),
        parseFloat(item.Latitude)
      ]);

      const feature = new Feature({
        geometry: new Point(coords),
      });

      feature.set('id', i);
      feature.set('data', item);

      features.push(feature);
    }

    const source = this.clusterSource.getSource() as VectorSource;
    source.clear();
    source.addFeatures(features);
    
    if (features.length > 0) {
      this.fitToFeatures();
    }
  }

  private fitToFeatures(): void {
    const source = this.clusterSource.getSource() as VectorSource;
    const extent = source.getExtent();

    if (extent && extent[0] !== Infinity) {
      this.map.getView().fit(extent, {
        padding: [50, 50, 50, 50],
        duration: 1000,
      });
    }
  }

  private setupSelection(): void {
    this.overlayLayer = new VectorLayer({
      source: new VectorSource(),
      style: (feature) => this.getSelectionStyle(feature as Feature<Geometry>),
    });

    this.selectInteraction = new Select({
      layers: [this.clusterLayer],
      style: (feature) =>
        this.getSelectedClusterStyle(feature as Feature<Geometry>),
      filter: (feature, layer) => {
        const clusterFeatures = feature.get('features');
        return !!clusterFeatures && clusterFeatures.length > 0;
      },
    });

    this.selectInteraction.on('select', (event: any) => {
      if (event.selected.length > 0) {
        const feature = event.selected[0];
        const clusterFeatures = feature.get('features') as Feature<Geometry>[];

        if (clusterFeatures && clusterFeatures.length > 1) {
          this.spreadCluster(feature, clusterFeatures);
        } else if (clusterFeatures && clusterFeatures.length === 1) {
          this.showFeatureDetails(clusterFeatures[0]);
        }
      }
    });

    this.map.addInteraction(this.selectInteraction);
  }

  private showFeatureDetails(feature: Feature<Geometry>): void {
    const data = feature.get('data');
    
    let message = '';
    
    if (data) {
      Object.keys(data).forEach(key => {
        if (key !== 'Longitude' && key !== 'Latitude') {
          const value = data[key];
          if (value !== undefined && value !== null && value !== '') {
            message += `${key}: ${value}\n`;
          }
        }
      });
    }
    
    alert(message || 'No information available');
  }

  private setupDetailSelection(): void {
    this.detailSelectInteraction = new Select({
      layers: [this.overlayLayer],
      filter: (feature, layer) => {
        return feature.get('selectClusterFeature') === true;
      },
      style: (feature) => {
        return new Style({
          image: new CircleStyle({
            radius: 8,
            stroke: new Stroke({
              color: 'rgba(255,255,0,1)',
              width: 3,
            }),
            fill: new Fill({
              color: 'rgba(255,255,0,0.5)',
            }),
          }),
        });
      },
    });

    this.detailSelectInteraction.on('select', (event: any) => {
      if (event.selected.length > 0) {
        const detailFeature = event.selected[0];
        const originalFeatures = detailFeature.get('features') as Feature<Geometry>[];
        
        if (originalFeatures && originalFeatures.length > 0) {
          const originalFeature = originalFeatures[0];
          this.showFeatureDetails(originalFeature);
        }
      }

      setTimeout(() => {
        this.detailSelectInteraction.getFeatures().clear();
      }, 100);
    });

    this.map.addInteraction(this.detailSelectInteraction);
  }

  private getSelectionStyle(feature: Feature<Geometry>): Style | Style[] {
    if (feature.get('selectClusterLink')) {
      return new Style({
        stroke: new Stroke({
          color: 'rgba(0,255,255,0.3)',
          width: 1,
        }),
      });
    } else {
      return new Style({
        image: new CircleStyle({
          radius: 5,
          stroke: new Stroke({
            color: 'rgba(0,255,255,1)',
            width: 1,
          }),
          fill: new Fill({
            color: 'rgba(0,255,255,0.3)',
          }),
        }),
      });
    }
  }

  private getSelectedClusterStyle(feature: Feature<Geometry>): Style[] {
    const clusterFeatures = feature.get('features') as Feature<Geometry>[];
    if (!clusterFeatures) return [];

    if (clusterFeatures.length > 1) {
      const styles = this.getClusterStyle(feature);

      if (clusterFeatures.length > 1) {
        const coords: Coordinate[] = [];

        clusterFeatures.forEach((f) => {
          const geometry = f.getGeometry();
          if (geometry instanceof Point) {
            const coord = geometry.getCoordinates();
            if (coord) {
              coords.push(coord);
            }
          }
        });

        if (coords.length > 2) {
          const hull = this.convexHull(coords);
          if (hull.length > 2) {
            const hullStyle = new Style({
              stroke: new Stroke({
                color: 'rgba(0,0,192,0.5)',
                width: 2,
              }),
              fill: new Fill({
                color: 'rgba(0,0,192,0.3)',
              }),
              geometry: new Polygon([hull]),
            });
            styles.push(hullStyle);
          }
        }
      }

      return styles;
    } else {
      return [
        new Style({
          image: new CircleStyle({
            radius: 5,
            stroke: new Stroke({
              color: 'rgba(0,0,192,0.5)',
              width: 2,
            }),
            fill: new Fill({
              color: 'rgba(0,0,192,0.3)',
            }),
          }),
        }),
      ];
    }
  }

  private spreadCluster(
    clusterFeature: Feature<Geometry>,
    clusterFeatures: Feature<Geometry>[]
  ): void {
    if (!clusterFeatures || clusterFeatures.length <= 1) return;

    const geometry = clusterFeature.getGeometry();
    if (!(geometry instanceof Point)) return;

    const center = geometry.getCoordinates();
    if (!center) return;

    const pix = this.map.getView().getResolution() || 1;
    const r = pix * 12 * (0.5 + clusterFeatures.length / 4);
    const source = this.overlayLayer.getSource();

    if (!source) return;

    source.clear();

    const max = Math.min(clusterFeatures.length, 10);

    for (let i = 0; i < max; i++) {
      const a = (2 * Math.PI * i) / max;
      const p: Coordinate = [
        center[0] + r * Math.sin(a),
        center[1] + r * Math.cos(a),
      ];

      const cf = new Feature({
        geometry: new Point(p),
        features: [clusterFeatures[i]],
        selectClusterFeature: true,
      });

      const lk = new Feature({
        geometry: new LineString([center, p]),
        selectClusterLink: true,
      });

      source.addFeature(cf);
      source.addFeature(lk);
    }

    this.map.addLayer(this.overlayLayer);
  }

  private convexHull(points: Coordinate[]): Coordinate[] {
    if (points.length < 3) return points;

    points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    const lower: Coordinate[] = [];
    const upper: Coordinate[] = [];

    for (const p of points) {
      while (
        lower.length >= 2 &&
        this.cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0
      ) {
        lower.pop();
      }
      lower.push(p);
    }

    for (let i = points.length - 1; i >= 0; i--) {
      while (
        upper.length >= 2 &&
        this.cross(
          upper[upper.length - 2],
          upper[upper.length - 1],
          points[i]
        ) <= 0
      ) {
        upper.pop();
      }
      upper.push(points[i]);
    }

    lower.pop();
    upper.pop();
    return lower.concat(upper);
  }

  private cross(o: Coordinate, a: Coordinate, b: Coordinate): number {
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  }

  public clearSelection(): void {
    this.selectInteraction.getFeatures().clear();
    if (this.detailSelectInteraction) {
      this.detailSelectInteraction.getFeatures().clear();
    }
    this.overlayLayer.getSource()?.clear();
    this.map.removeLayer(this.overlayLayer);
  }

  public clearAllFeatures(): void {
    (this.clusterSource.getSource() as VectorSource).clear();
    this.clearSelection();
  }
}