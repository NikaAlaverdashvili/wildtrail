import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { GlassCard } from '../../shared/components/glass-card/glass-card';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LocalizedPipe } from '../../shared/pipes/localized.pipe';
import { TrackingService } from '../../core/services/tracking.service';
import { TrailService } from '../../core/services/trail.service';
import { TranslationService } from '../../core/i18n/translation.service';

@Component({
  selector: 'app-tracking',
  standalone: true,
  imports: [MatIconModule, GlassCard, TranslatePipe, LocalizedPipe],
  templateUrl: './tracking.html',
  styleUrl: './tracking.scss',
})
export class Tracking {
  protected readonly tracking = inject(TrackingService);
  private readonly trailService = inject(TrailService);
  private readonly router = inject(Router);
  private readonly i18n = inject(TranslationService);

  protected readonly trails = this.trailService.trails;
  protected readonly linkedTrailId = signal<string>('');
  protected readonly justFinished = signal(false);

  start(): void {
    this.justFinished.set(false);
    this.tracking.start();
  }

  pause(): void {
    this.tracking.pause();
  }

  resume(): void {
    this.tracking.resume();
  }

  finish(): void {
    this.tracking.finish(this.linkedTrailId() || undefined);
    this.justFinished.set(true);
    this.linkedTrailId.set('');
  }

  discard(): void {
    if (confirm(this.i18n.translate('tracking.discardConfirm'))) {
      this.tracking.discard();
    }
  }

  goHome(): void {
    this.justFinished.set(false);
    this.router.navigateByUrl('/');
  }

  protected formatDuration(totalSeconds: number): string {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  }
}

