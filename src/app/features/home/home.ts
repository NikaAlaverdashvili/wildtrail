import { Component, inject, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { GlassCard } from '../../shared/components/glass-card/glass-card';
import { RatingStars } from '../../shared/components/rating-stars/rating-stars';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LocalizedPipe } from '../../shared/pipes/localized.pipe';
import { AuthService } from '../../core/services/auth.service';
import { TrailService } from '../../core/services/trail.service';
import { TrackingService } from '../../core/services/tracking.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, MatIconModule, GlassCard, RatingStars, TranslatePipe, LocalizedPipe, DecimalPipe],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly auth = inject(AuthService);
  private readonly trailService = inject(TrailService);
  private readonly tracking = inject(TrackingService);

  protected readonly user = this.auth.currentUser;
  protected readonly recommended = computed(() => this.trailService.trails().slice(0, 4));

  protected readonly lastTrack = computed(() => {
    const tracks = this.tracking.getSavedTracks();
    return tracks.length > 0 ? tracks[0] : null;
  });
}
