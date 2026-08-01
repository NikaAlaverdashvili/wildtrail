import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { GlassCard } from '../../shared/components/glass-card/glass-card';
import { RatingStars } from '../../shared/components/rating-stars/rating-stars';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LocalizedPipe } from '../../shared/pipes/localized.pipe';
import { AuthService } from '../../core/services/auth.service';
import { TrackingService } from '../../core/services/tracking.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { TrailService } from '../../core/services/trail.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterLink, MatIconModule, GlassCard, RatingStars, TranslatePipe, LocalizedPipe],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  protected readonly auth = inject(AuthService);
  private readonly tracking = inject(TrackingService);
  private readonly favorites = inject(FavoritesService);
  private readonly trailService = inject(TrailService);
  private readonly router = inject(Router);

  protected readonly tracks = computed(() => this.tracking.getSavedTracks());
  protected readonly totalDistanceKm = computed(() =>
    Math.round(this.tracks().reduce((sum, t) => sum + t.distanceKm, 0) * 10) / 10,
  );
  protected readonly completedCount = computed(() => this.tracks().length);

  protected readonly favoriteTrails = computed(() =>
    this.favorites
      .favoriteIds()
      .map((id) => this.trailService.getById(id))
      .filter((t): t is NonNullable<typeof t> => !!t),
  );

  protected readonly memberSinceYear = computed(() => {
    const user = this.auth.currentUser();
    return user ? new Date(user.createdAt).getFullYear() : null;
  });

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }

  formatDate(iso: number): string {
    return new Date(iso).toLocaleDateString();
  }
}
