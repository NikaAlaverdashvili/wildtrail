import { Injectable, computed, signal } from '@angular/core';
import { AuthService } from './auth.service';

const FAVORITES_KEY = 'wildtrail_favorites'; // { [userIdOrGuest]: string[] }

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly store = signal<Record<string, string[]>>(this.load());

  constructor(private readonly auth: AuthService) {}

  private readonly scopeKey = computed(() => this.auth.currentUser()?.id ?? 'guest');

  readonly favoriteIds = computed(() => this.store()[this.scopeKey()] ?? []);

  isFavorite(trailId: string): boolean {
    return this.favoriteIds().includes(trailId);
  }

  toggle(trailId: string): void {
    const scope = this.scopeKey();
    const current = this.store()[scope] ?? [];
    const next = current.includes(trailId) ? current.filter((id) => id !== trailId) : [...current, trailId];
    const updated = { ...this.store(), [scope]: next };
    this.store.set(updated);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  }

  private load(): Record<string, string[]> {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }
}
