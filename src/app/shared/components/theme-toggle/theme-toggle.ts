import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ThemeService } from '../../../core/services/theme.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [MatIconModule, TranslatePipe],
  template: `
    <button
      type="button"
      class="theme-toggle"
      (click)="theme.toggle()"
      [attr.aria-label]="(theme.mode() === 'dark' ? 'settings.themeLight' : 'settings.themeDark') | translate"
      [attr.aria-pressed]="theme.mode() === 'dark'"
    >
      <mat-icon>{{ theme.mode() === 'dark' ? 'wb_sunny' : 'brightness_3' }}</mat-icon>
    </button>
  `,
  styleUrl: './theme-toggle.scss',
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);
}
