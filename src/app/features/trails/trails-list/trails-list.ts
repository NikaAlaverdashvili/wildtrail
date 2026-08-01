import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { GlassCard } from '../../../shared/components/glass-card/glass-card';
import { RatingStars } from '../../../shared/components/rating-stars/rating-stars';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { LocalizedPipe } from '../../../shared/pipes/localized.pipe';
import { TrailService } from '../../../core/services/trail.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { Difficulty } from '../../../core/models/trail.model';

type ViewMode = 'grid' | 'list';

const DISTANCE_BANDS = [5, 10, 15, 25];

@Component({
  selector: 'app-trails-list',
  standalone: true,
  imports: [RouterLink, MatIconModule, GlassCard, RatingStars, TranslatePipe, LocalizedPipe],
  templateUrl: './trails-list.html',
  styleUrl: './trails-list.scss',
})
export class TrailsList {
  protected readonly trailService = inject(TrailService);
  protected readonly favorites = inject(FavoritesService);

  protected readonly filter = this.trailService.filter;
  protected readonly filtered = this.trailService.filteredTrails;
  protected readonly regions = this.trailService.regions;
  protected readonly viewMode = signal<ViewMode>('grid');
  protected readonly distanceBands = DISTANCE_BANDS;

  onSearch(value: string): void {
    this.trailService.setFilter({ query: value });
  }

  onDifficultyChange(value: string): void {
    this.trailService.setFilter({ difficulty: value as Difficulty | 'all' });
  }

  onRegionChange(value: string): void {
    this.trailService.setFilter({ region: value });
  }

  onMaxDistanceChange(value: string): void {
    this.trailService.setFilter({ maxDistanceKm: value ? Number(value) : null });
  }

  toggleFavorite(event: Event, trailId: string): void {
    event.preventDefault();
    event.stopPropagation();
    this.favorites.toggle(trailId);
  }

  resetFilters(): void {
    this.trailService.resetFilter();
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
