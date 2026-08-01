import { Component, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GlassCard } from '../../shared/components/glass-card/glass-card';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { ThemeService } from '../../core/services/theme.service';
import { TranslationService } from '../../core/i18n/translation.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [MatIconModule, GlassCard, TranslatePipe],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  protected readonly theme = inject(ThemeService);
  protected readonly i18n = inject(TranslationService);
  private readonly auth = inject(AuthService);
  private readonly snackbar = inject(MatSnackBar);

  protected readonly cleared = signal(false);

  clearLocalData(): void {
    const confirmed = confirm(this.i18n.translate('settings.clearDataConfirm'));
    if (!confirmed) return;

    this.auth.logout();
    localStorage.removeItem('wildtrail_users');
    localStorage.removeItem('wildtrail_tracks');
    localStorage.removeItem('wildtrail_favorites');
    // Deliberately NOT clearing wildtrail_lang/wildtrail_theme - those are
    // presentation preferences, not "data" in the sense this action promises.

    this.cleared.set(true);
    this.snackbar.open(this.i18n.translate('settings.clearDataDone'), undefined, { duration: 3000 });
  }
}
