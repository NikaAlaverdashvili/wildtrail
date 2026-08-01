import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, computed, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { MatIconModule } from '@angular/material/icon';
import { GlassCard } from '../../../shared/components/glass-card/glass-card';
import { RatingStars } from '../../../shared/components/rating-stars/rating-stars';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { LocalizedPipe } from '../../../shared/pipes/localized.pipe';
import { TrailService } from '../../../core/services/trail.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { Difficulty, TrailMarkerType } from '../../../core/models/trail.model';

const MARKER_COLORS: Record<TrailMarkerType, string> = {
  water: '#2d6a4f',
  shelter: '#a9764f',
  camping: '#6b4f3a',
};

@Component({
  selector: 'app-trail-detail',
  standalone: true,
  imports: [RouterLink, MatIconModule, GlassCard, RatingStars, TranslatePipe, LocalizedPipe],
  templateUrl: './trail-detail.html',
  styleUrl: './trail-detail.scss',
})
export class TrailDetail implements AfterViewInit, OnDestroy {
  @ViewChild('previewMap') private previewMapRef?: ElementRef<HTMLDivElement>;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly trailService = inject(TrailService);
  protected readonly favorites = inject(FavoritesService);

  protected readonly trail = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? this.trailService.getById(id) : undefined;
  });

  protected readonly waterSources = computed(() => this.trail()?.markers.filter((m) => m.type === 'water') ?? []);
  protected readonly shelters = computed(() => this.trail()?.markers.filter((m) => m.type === 'shelter') ?? []);
  protected readonly campingAreas = computed(() => this.trail()?.markers.filter((m) => m.type === 'camping') ?? []);

  private map?: L.Map;

  ngAfterViewInit(): void {
    const trail = this.trail();
    if (!trail || !this.previewMapRef) return;

    this.map = L.map(this.previewMapRef.nativeElement, {
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(this.map);

    const latlngs = trail.path.map((p) => [p.lat, p.lng] as L.LatLngTuple);
    L.polyline(latlngs, { color: '#2d6a4f', weight: 4 }).addTo(this.map);

    for (const marker of trail.markers) {
      L.circleMarker([marker.position.lat, marker.position.lng], {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: MARKER_COLORS[marker.type],
        fillOpacity: 1,
      }).addTo(this.map);
    }

    this.map.fitBounds(L.latLngBounds(latlngs), { padding: [24, 24] });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  toggleFavorite(): void {
    const trail = this.trail();
    if (trail) this.favorites.toggle(trail.id);
  }

  goToMap(): void {
    const trail = this.trail();
    this.router.navigate(['/map'], { queryParams: trail ? { trail: trail.id } : {} });
  }

  goToWeather(): void {
    const trail = this.trail();
    this.router.navigate(['/weather'], { queryParams: trail ? { trail: trail.id } : {} });
  }

  goToTracking(): void {
    this.router.navigateByUrl('/tracking');
  }

  protected difficultyKey(difficulty: Difficulty): string {
    const map: Record<Difficulty, string> = {
      easy: 'trails.difficultyEasy',
      moderate: 'trails.difficultyModerate',
      hard: 'trails.difficultyHard',
      expert: 'trails.difficultyExpert',
    };
    return map[difficulty];
  }
}
