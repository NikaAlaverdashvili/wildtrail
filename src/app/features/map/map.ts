import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import * as L from 'leaflet';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LocalizedPipe } from '../../shared/pipes/localized.pipe';
import { TrailService } from '../../core/services/trail.service';
import { GeolocationService } from '../../core/services/geolocation.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { TrailMarkerType } from '../../core/models/trail.model';

// Leaflet ships its default marker images as separate files that Angular's
// bundler doesn't know to wire up automatically. We instead copy them via
// angular.json's assets config (see node_modules/leaflet/dist/images ->
// "leaflet/") and point the default icon at that copied location.
const DEFAULT_ICON = L.icon({
  iconUrl: 'leaflet/marker-icon.png',
  iconRetinaUrl: 'leaflet/marker-icon-2x.png',
  shadowUrl: 'leaflet/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DEFAULT_ICON;

const MARKER_COLORS: Record<TrailMarkerType, string> = {
  water: '#2d6a4f',
  shelter: '#a9764f',
  camping: '#6b4f3a',
};

const MARKER_GLYPH: Record<TrailMarkerType, string> = {
  water: '💧',
  shelter: '🛖',
  camping: '⛺',
};

type BaseLayerKey = 'osm' | 'topo' | 'satellite';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [MatIconModule, TranslatePipe, LocalizedPipe],
  templateUrl: './map.html',
  styleUrl: './map.scss',
})
export class MapPage implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: true }) private mapContainerRef!: ElementRef<HTMLDivElement>;

  private readonly trailService = inject(TrailService);
  private readonly geo = inject(GeolocationService);
  private readonly i18n = inject(TranslationService);
  private readonly route = inject(ActivatedRoute);

  protected readonly trails = this.trailService.trails;
  protected readonly activeLayer = signal<BaseLayerKey>('osm');
  protected readonly locating = signal(false);
  protected readonly locateFailed = signal(false);
  protected readonly focusedTrailId = signal<string>(this.route.snapshot.queryParamMap.get('trail') ?? 'all');

  protected readonly focusedTrail = computed(() => {
    const id = this.focusedTrailId();
    return id === 'all' ? null : this.trailService.getById(id) ?? null;
  });

  private map!: L.Map;
  private baseLayers!: Record<BaseLayerKey, L.TileLayer>;
  private trailLayerGroup!: L.LayerGroup;
  private userMarker: L.CircleMarker | null = null;

  ngAfterViewInit(): void {
    this.initMap();
    this.renderTrails({ fitToFocused: true });
    this.locateUser(true);
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  setLayer(key: BaseLayerKey): void {
    if (key === this.activeLayer()) return;
    this.map.removeLayer(this.baseLayers[this.activeLayer()]);
    this.map.addLayer(this.baseLayers[key]);
    this.activeLayer.set(key);
  }

  locateUser(silent = false): void {
    this.locating.set(true);
    this.locateFailed.set(false);
    this.geo
      .getCurrentPosition()
      .then((pos) => {
        const latlng: L.LatLngExpression = [pos.coords.latitude, pos.coords.longitude];
        if (!this.userMarker) {
          this.userMarker = L.circleMarker(latlng, {
            radius: 8,
            color: '#ffffff',
            weight: 2,
            fillColor: '#2d6a4f',
            fillOpacity: 1,
          }).addTo(this.map);
        } else {
          this.userMarker.setLatLng(latlng);
        }
        if (!silent) this.map.setView(latlng, 12);
      })
      .catch(() => this.locateFailed.set(!silent ? true : this.locateFailed()))
      .finally(() => this.locating.set(false));
  }

  onFocusTrailChange(id: string): void {
    this.focusedTrailId.set(id);
    const trail = this.focusedTrail();
    if (trail) {
      const bounds = L.latLngBounds(trail.path.map((p) => [p.lat, p.lng] as L.LatLngTuple));
      this.map.fitBounds(bounds, { padding: [40, 40] });
    } else {
      this.fitAllTrails();
    }
  }

  private initMap(): void {
    this.map = L.map(this.mapContainerRef.nativeElement, {
      center: [42.3, 43.5], // roughly central Georgia
      zoom: 7,
      zoomControl: false,
    });

    this.baseLayers = {
      osm: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }),
      topo: L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenTopoMap contributors',
        maxZoom: 17,
      }),
      satellite: L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'Tiles &copy; Esri', maxZoom: 19 },
      ),
    };
    this.baseLayers.osm.addTo(this.map);

    L.control.zoom({ position: 'topright' }).addTo(this.map);
    this.trailLayerGroup = L.layerGroup().addTo(this.map);
  }

  private renderTrails(options: { fitToFocused?: boolean } = {}): void {
    this.trailLayerGroup.clearLayers();

    for (const trail of this.trails()) {
      const latlngs = trail.path.map((p) => [p.lat, p.lng] as L.LatLngTuple);
      L.polyline(latlngs, { color: '#2d6a4f', weight: 4, opacity: 0.85 }).addTo(this.trailLayerGroup);

      for (const marker of trail.markers) {
        const label = this.i18n.lang() === 'ka' ? marker.name.ka : marker.name.en;
        L.circleMarker([marker.position.lat, marker.position.lng], {
          radius: 7,
          color: '#ffffff',
          weight: 2,
          fillColor: MARKER_COLORS[marker.type],
          fillOpacity: 1,
        })
          .bindPopup(`${MARKER_GLYPH[marker.type]} ${label}`)
          .addTo(this.trailLayerGroup);
      }
    }

    const focused = options.fitToFocused ? this.focusedTrail() : null;
    if (focused) {
      const bounds = L.latLngBounds(focused.path.map((p) => [p.lat, p.lng] as L.LatLngTuple));
      this.map.fitBounds(bounds, { padding: [40, 40] });
    } else {
      this.fitAllTrails();
    }
  }

  private fitAllTrails(): void {
    const allPoints = this.trails().flatMap((t) => t.path.map((p) => [p.lat, p.lng] as L.LatLngTuple));
    if (allPoints.length > 0) {
      this.map.fitBounds(L.latLngBounds(allPoints), { padding: [30, 30] });
    }
  }
}
