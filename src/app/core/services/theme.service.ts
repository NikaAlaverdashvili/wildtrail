import { Injectable, effect, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'wildtrail_theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly _mode = signal<ThemeMode>(this.resolveInitial());
  readonly mode = this._mode.asReadonly();

  constructor() {
    // Reflect the mode onto <html data-theme="..."> and persist it, any time it changes.
    effect(() => {
      const mode = this._mode();
      document.documentElement.setAttribute('data-theme', mode);
      localStorage.setItem(STORAGE_KEY, mode);
    });

    // Keep in sync with OS-level changes if the user hasn't made an explicit manual choice yet.
    if (!localStorage.getItem(STORAGE_KEY)) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem(STORAGE_KEY + '_manual')) {
          this._mode.set(e.matches ? 'dark' : 'light');
        }
      });
    }
  }

  toggle(): void {
    this.set(this._mode() === 'light' ? 'dark' : 'light');
  }

  set(mode: ThemeMode): void {
    this._mode.set(mode);
    localStorage.setItem(STORAGE_KEY + '_manual', '1');
  }

  private resolveInitial(): ThemeMode {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
