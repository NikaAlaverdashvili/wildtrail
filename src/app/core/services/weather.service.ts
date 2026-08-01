import { Injectable } from '@angular/core';
import { WeatherCondition, WeatherDay, WeatherForecast } from '../models/weather.model';

const CONDITIONS: WeatherCondition[] = ['sunny', 'partlyCloudy', 'cloudy', 'rain', 'storm', 'snow', 'fog'];

/**
 * Mock weather module. There is no real weather backend wired up yet - this
 * generates a deterministic-per-region forecast so the same trail always
 * shows a consistent (if fictional) forecast during a session, instead of
 * jumping around randomly on every re-render.
 *
 * --------------------------------------------------------------------------
 * TO GO LIVE WITH A REAL PROVIDER:
 * 1. Pick a provider - e.g. Open-Meteo (no key required) or OpenWeatherMap.
 * 2. Insert your API key here:
 *      private readonly API_KEY = 'YOUR_API_KEY';
 * 3. Replace generateMock() below with an HttpClient call, e.g.:
 *      https://api.openweathermap.org/data/2.5/forecast
 *        ?lat={lat}&lon={lon}&units=metric&appid={API_KEY}
 * 4. Map the provider's response shape onto WeatherForecast/WeatherDay
 *    (see core/models/weather.model.ts) so the rest of the app - which only
 *    depends on that interface - doesn't need to change at all.
 * --------------------------------------------------------------------------
 */
@Injectable({ providedIn: 'root' })
export class WeatherService {
  getForecast(regionKey: string, lat?: number, lng?: number): WeatherForecast {
    return this.generateMock(regionKey, lat, lng);
  }

  private generateMock(seed: string, lat?: number, lng?: number): WeatherForecast {
    const rand = this.seededRandom(seed + (lat ?? 0) + (lng ?? 0));
    const baseTemp = 22 - Math.abs((lat ?? 42) - 42) * 2; // rough: cooler further from ~42°N

    const daily: WeatherDay[] = Array.from({ length: 5 }).map((_, i) => {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const drift = (rand() - 0.5) * 8;
      const high = Math.round(baseTemp + drift);
      return {
        dateIso: date.toISOString().slice(0, 10),
        condition: CONDITIONS[Math.floor(rand() * CONDITIONS.length)],
        tempHighC: high,
        tempLowC: high - Math.round(6 + rand() * 4),
        windKmh: Math.round(5 + rand() * 30),
        precipChancePercent: Math.round(rand() * 100),
      };
    });

    return {
      regionKey: seed,
      updatedAt: Date.now(),
      current: { ...daily[0], tempC: daily[0].tempHighC - Math.round(rand() * 3) },
      daily,
    };
  }

  /** Small deterministic PRNG (mulberry32) seeded from a string, so results are stable per-trail. */
  private seededRandom(seedStr: string): () => number {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) {
      h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    let a = h;
    return () => {
      a = Math.imul(a ^ (a >>> 15), a | 1);
      a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
      return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
    };
  }
}
