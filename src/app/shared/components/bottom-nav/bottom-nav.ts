import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '../../pipes/translate.pipe';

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
  { path: '/profile', icon: 'person', labelKey: 'nav.profile' },
];

/** Mobile-only bottom tab bar (hidden on tablet/desktop via CSS - see bottom-nav.scss). */
@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule, TranslatePipe],
  template: `
    <nav class="bottom-nav" aria-label="Primary">
      @for (item of items; track item.path) {
        <a
          class="bottom-nav__item"
          [routerLink]="item.path"
          routerLinkActive="bottom-nav__item--active"
          [routerLinkActiveOptions]="{ exact: item.path === '/' }"
        >
          <mat-icon>{{ item.icon }}</mat-icon>
          <span>{{ item.labelKey | translate }}</span>
        </a>
      }
    </nav>
  `,
  styleUrl: './bottom-nav.scss',
})
export class BottomNav {
  protected readonly items = ITEMS;
}
