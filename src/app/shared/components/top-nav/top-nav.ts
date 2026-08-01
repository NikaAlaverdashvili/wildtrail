import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { LanguageSwitcher } from '../language-switcher/language-switcher';
import { ThemeToggle } from '../theme-toggle/theme-toggle';

interface NavItem {
  path: string;
  icon: string;
  labelKey: string;
}

const ITEMS: NavItem[] = [
  { path: '/', icon: 'home', labelKey: 'nav.home' },
  { path: '/trails', icon: 'route', labelKey: 'nav.trails' },
  { path: '/map', icon: 'map', labelKey: 'nav.map' },
  { path: '/tracking', icon: 'my_location', labelKey: 'nav.tracking' },
  { path: '/weather', icon: 'wb_sunny', labelKey: 'nav.weather' },
  { path: '/profile', icon: 'person', labelKey: 'nav.profile' },
  { path: '/settings', icon: 'settings', labelKey: 'nav.settings' },
];

/** Tablet/desktop-only top navigation bar (hidden on mobile - bottom-nav takes over there). */
@Component({
  selector: 'app-top-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule, TranslatePipe, LanguageSwitcher, ThemeToggle],
  template: `
    <header class="top-nav">
      <a class="top-nav__brand" routerLink="/">
        <mat-icon class="top-nav__brand-icon">landscape</mat-icon>
        <span>WildTrail</span>
      </a>

      <nav class="top-nav__links" aria-label="Primary">
        @for (item of items; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="top-nav__link--active"
            [routerLinkActiveOptions]="{ exact: item.path === '/' }"
            class="top-nav__link"
          >
            <mat-icon>{{ item.icon }}</mat-icon>
            <span>{{ item.labelKey | translate }}</span>
          </a>
        }
      </nav>

      <div class="top-nav__actions">
        <app-language-switcher></app-language-switcher>
        <app-theme-toggle></app-theme-toggle>
      </div>
    </header>
  `,
  styleUrl: './top-nav.scss',
})
export class TopNav {
  protected readonly items = ITEMS;
}
