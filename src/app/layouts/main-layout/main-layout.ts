import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopNav } from '../../shared/components/top-nav/top-nav';
import { BottomNav } from '../../shared/components/bottom-nav/bottom-nav';
import { SosButton } from '../../features/sos/sos-button';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, TopNav, BottomNav, SosButton, TranslatePipe],
  template: `
    @if (offline()) {
      <div class="offline-banner" role="status">
        <span>{{ 'common.offlineNotice' | translate }}</span>
      </div>
    }

    <app-top-nav></app-top-nav>

    <main class="app-content">
      <router-outlet></router-outlet>
    </main>

    <app-bottom-nav></app-bottom-nav>
    <app-sos-button></app-sos-button>
  `,
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  protected readonly offline = signal(!navigator.onLine);

  constructor() {
    window.addEventListener('online', () => this.offline.set(false));
    window.addEventListener('offline', () => this.offline.set(true));
  }
}
