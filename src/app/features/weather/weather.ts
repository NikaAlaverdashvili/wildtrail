import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { GlassCard } from '../../shared/components/glass-card/glass-card';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LocalizedPipe } from '../../shared/pipes/localized.pipe';
import { TrailService } from '../../core/services/trail.service';
import { WeatherService } from '../../core/services/weather.service';
import { WeatherCondition } from '../../core/models/weather.model';

const CONDITION_ICON: Record<WeatherCondition, string> = {
  sunny: 'wb_sunny',
  partlyCloudy: 'wb_cloudy',
  cloudy: 'wb_cloudy',
  rain: 'grain',
  storm: 'flash_on',
  snow: 'ac_unit',
  fog: 'wb_cloudy',
};

const CONDITION_KEY: Record<WeatherCondition, string> = {
  sunny: 'weather.conditions.sunny',
  partlyCloudy: 'weather.conditions.partlyCloudy',
  cloudy: 'weather.conditions.cloudy',
  rain: 'weather.conditions.rain',
  storm: 'weather.conditions.storm',
  snow: 'weather.conditions.snow',
  fog: 'weather.conditions.fog',
};

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [MatIconModule, GlassCard, TranslatePipe, LocalizedPipe],
  templateUrl: './weather.html',
  styleUrl: './weather.scss',
})
export class Weather {
  private readonly route = inject(ActivatedRoute);
  private readonly trailService = inject(TrailService);
  private readonly weatherService = inject(WeatherService);

  protected readonly trails = this.trailService.trails;
  protected readonly selectedTrailId = signal<string>(this.route.snapshot.queryParamMap.get('trail') ?? '');

  protected readonly selectedTrail = computed(() => {
    const id = this.selectedTrailId();
    return id ? this.trailService.getById(id) : undefined;
  });

  protected readonly forecast = computed(() => {
    const trail = this.selectedTrail();
    if (!trail) return null;
    const midpoint = trail.path[Math.floor(trail.path.length / 2)];
    return this.weatherService.getForecast(trail.id, midpoint?.lat, midpoint?.lng);
  });

  onTrailChange(id: string): void {
    this.selectedTrailId.set(id);
  }

  iconFor(condition: WeatherCondition): string {
    return CONDITION_ICON[condition];
  }

  keyFor(condition: WeatherCondition): string {
    return CONDITION_KEY[condition];
  }

  protected weekdayShort(dateIso: string): string {
    return new Date(dateIso).toLocaleDateString(undefined, { weekday: 'short' });
  }
}
