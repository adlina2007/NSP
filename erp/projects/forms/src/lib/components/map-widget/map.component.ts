import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy, Input } from '@angular/core';
import * as maplibregl from 'maplibre-gl';
import { Map, NavigationControl, Marker, setRTLTextPlugin, LngLatBoundsLike } from 'maplibre-gl';
import { MapService } from '../../services/map.service';
import { environment } from 'common-services';
import MaplibreTerradrawControl from '@watergis/maplibre-gl-terradraw';
import {TerraDraw} from "terra-draw";

@Component({
  selector: 'gis-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
  standalone:false
})
export class MapComponent implements OnInit, AfterViewInit, OnDestroy {
  map!: Map;
  @ViewChild('map')
  private mapContainer!: ElementRef<HTMLElement>;
  markers: Marker[] = [];
  @Input() initialState: string;
  @Input() strPoly: string;
  @Input() mood: string;
  state: any;
  shapeAdded = false;
  drawControl: MaplibreTerradrawControl;
  terraDraw: TerraDraw;
  constructor(private mapService: MapService) { }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    let settings = window.localStorage.getItem('settings');
    this.state = { lng: JSON.parse(settings).lng, lat: JSON.parse(settings).lat, zoom: 17 };
    if (this.initialState) {
      var split = this.initialState.split(',');
      this.state.lng = split[1];
      this.state.lat = split[0];
      this.state.zoom = 14
    }
    this.map = new Map({
      container: this.mapContainer.nativeElement,
      style: `https://api.maptiler.com/maps/basic-v2/style.json?key=${environment['apiKeyMap']}`,
      center: [this.state.lng, this.state.lat],
      zoom: this.state.zoom,
      pitch: 45,
      bearing: -17.6,
      // antialias: true
      
    });
    this.map.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: {
          enableHighAccuracy: true
        },
        trackUserLocation: true
      })
    );
    this.map.addControl(new NavigationControl());
    if (this.initialState) {
      const marker = new Marker({ color: "#116bfa" })
        .setLngLat([this.state.lng, this.state.lat])
        .addTo(this.map);
      this.markers.push(marker);

    }
    this.map.on('load', () => {
      const layers = this.map.getStyle()?.layers as any;
      let labelLayerId;
      if (layers) {
        for (let i = 0; i < layers.length; i++) {
          if (layers[i].type === 'symbol' && layers[i].layout['text-field']) {
            labelLayerId = layers[i].id;
            break;
          }
        }
      }

      this.map.addSource('openmaptiles', {
        url: `https://api.maptiler.com/tiles/v3/tiles.json?key=${environment['apiKeyMap']}`,
        type: 'vector',
      });

      this.map.addLayer(
        {
          'id': '3d-buildings',
          'source': 'openmaptiles',
          'source-layer': 'building',
          'type': 'fill-extrusion',
          'minzoom': 15,
          'filter': ['!=', ['get', 'hide_3d'], true],
          'paint': {
            'fill-extrusion-color': [
              'interpolate',
              ['linear'],
              ['get', 'render_height'],
              0, 'lightgray',
              200, 'royalblue',
              400, 'lightblue'
            ],
            'fill-extrusion-height': [
              'interpolate',
              ['linear'],
              ['zoom'],
              15, 0,
              16, ['get', 'render_height']
            ],
            'fill-extrusion-base': [
              'case',
              ['>=', ['get', 'zoom'], 16],
              ['get', 'render_min_height'],
              0
            ]
          }
        },
        labelLayerId
      );

    });

    if (maplibregl.getRTLTextPluginStatus() === 'unavailable') {
      setRTLTextPlugin(
        'https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.2.3/mapbox-gl-rtl-text.js',
        true
      ).then(x => {
      });
    }
    if (this.mood == 'gis') {
      this.map.on('click', (e) => this.onMapClick(e));
    }
    else {
      this.drow();
    }

  }
  undoMarker() {
    const lastMarker = this.markers.pop();
    if (lastMarker) { lastMarker.remove(); }
  }
  drow() {
    this.drawControl = new MaplibreTerradrawControl({
      modes: [
        "render",
        "polygon",
        "rectangle",
        "angled-rectangle",
        "sensor",
        "sector",
        "circle",
        "freehand",
        "select",
        "delete-selection",
        "delete"
      ],
      open: true,
    });
    this.map.addControl(this.drawControl, 'top-left');
    const drawInstance = this.drawControl.getTerraDrawInstance();

    drawInstance.on('finish', (id: any) => {
      const snapshot = drawInstance.getSnapshot() as any;
      if (snapshot.length == 1) {
        let coordinates = snapshot[0].geometry.coordinates
        let str = JSON.stringify(coordinates)
        this.mapService.polygan(str);
       
      }
      if (snapshot.length == 2) {
        let coordinates = snapshot[1].geometry.coordinates
        let str = JSON.stringify(coordinates)
        this.mapService.polygan(str);
        
        drawInstance.removeFeatures([snapshot[0].id]);
      }
    });

    if (this.strPoly) {
      this.addPolygon(drawInstance);
    }


  }
  addPolygon(drawInstance) {
    const coordinates = JSON.parse(this.strPoly);

    const polygonFeature = {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: coordinates
      },
      properties: {
        mode: "rectangle"
      },
    } as any;
    setTimeout(() => {
      drawInstance.addFeatures([polygonFeature]);
      var center = this.calculateCentroid(coordinates[0]);
      const bounds = this.calculateBoundingBox(coordinates[0]);
      this.map.setCenter(center);
      this.map.fitBounds(bounds as LngLatBoundsLike, { padding: 50 });
      //this.map.setZoom(10);
    }, 500);

  }

  onMapClick(event) {
    this.mapService.changeLocation(event.lngLat);
    this.undoMarker();
    const marker = new Marker({ color: "#FF0000" })
      .setLngLat(event.lngLat)
      .addTo(this.map); this.markers.push(marker);
  }
  calculateCentroid(coordinates: number[][]): [number, number] {
    let xSum = 0; let ySum = 0;
    const numPoints = coordinates.length;
    coordinates.forEach(point => {
      xSum += point[0];
      ySum += point[1];
    });

    return [xSum / numPoints, ySum / numPoints];
  }

  calculateBoundingBox(coordinates: number[][]): [[number, number], [number, number]] {
    let minX = coordinates[0][0];
    let maxX = coordinates[0][0];
    let minY = coordinates[0][1];
    let maxY = coordinates[0][1];
    for (const coord of coordinates) {
      if (coord[0] < minX) minX = coord[0];
      if (coord[0] > maxX) maxX = coord[0];
      if (coord[1] < minY) minY = coord[1];
      if (coord[1] > maxY) maxY = coord[1];
    } return [[minX, minY], [maxX, maxY]];
  }
  ngOnDestroy() {
    this.map?.remove();
  }

}
