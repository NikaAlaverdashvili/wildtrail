import { Component, OnInit, inject, signal } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GeolocationService } from '../../core/services/geolocation.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { TranslationService } from '../../core/i18n/translation.service';

type LocateState = 'locating' | 'found' | 'error';

@Component({
  selector: 'app-sos-dialog',
  standalone: true,
  imports: [MatDialogModule, MatIconModule, TranslatePipe],
  template: `
    <div class="sos-dialog">
      <div class="sos-dialog__header">
        <mat-icon>warning</mat-icon>
        <h2>{{ 'sos.dialogTitle' | translate }}</h2>
      </div>

      <p class="sos-dialog__disclaimer">{{ 'sos.disclaimer' | translate }}</p>

      <div class="sos-dialog__location">
        <span class="sos-dialog__label">{{ 'sos.yourLocation' | translate }}</span>
        @switch (state()) {
          @case ('locating') {
            <span class="sos-dialog__value">{{ 'sos.locating' | translate }}</span>
          }
          @case ('found') {
            <span class="sos-dialog__value sos-dialog__coords">{{ lat()!.toFixed(5) }}, {{ lng()!.toFixed(5) }}</span>
          }
          @case ('error') {
            <span class="sos-dialog__value sos-dialog__error">{{ 'map.locateError' | translate }}</span>
          }
        }
      </div>

      <button
        type="button"
        class="sos-dialog__action sos-dialog__action--primary"
        [disabled]="state() !== 'found' || shared()"
        (click)="shareLocation()"
      >
        <mat-icon>my_location</mat-icon>
        {{ 'sos.shareLocation' | translate }}
      </button>

      @if (shared()) {
        <p class="sos-dialog__confirmation">{{ 'sos.shared' | translate }}</p>
      }

      <a class="sos-dialog__action sos-dialog__action--call" href="tel:112">
        <mat-icon>call</mat-icon>
        {{ 'sos.callEmergency' | translate }}
      </a>

      <button type="button" class="sos-dialog__close" (click)="dialogRef.close()">
        {{ 'sos.close' | translate }}
      </button>
    </div>
  `,
  styleUrl: './sos-dialog.scss',
})
export class SosDialog implements OnInit {
  protected readonly dialogRef = inject(MatDialogRef<SosDialog>);
  private readonly geo = inject(GeolocationService);
  private readonly snackbar = inject(MatSnackBar);
  private readonly i18n = inject(TranslationService);

  protected readonly state = signal<LocateState>('locating');
  protected readonly lat = signal<number | null>(null);
  protected readonly lng = signal<number | null>(null);
  protected readonly shared = signal(false);

  ngOnInit(): void {
    this.geo
      .getCurrentPosition()
      .then((pos) => {
        this.lat.set(pos.coords.latitude);
        this.lng.set(pos.coords.longitude);
        this.state.set('found');
      })
      .catch(() => this.state.set('error'));
  }

  shareLocation(): void {
    // --------------------------------------------------------------------
    // DEMO ONLY. A real implementation would call a backend endpoint here,
    // e.g.:
    //   POST /api/emergency/share  { lat, lng, userId, contacts }
    // which would in turn trigger a real SMS provider (Twilio, Vonage, a
    // national emergency API, etc.) to notify the person's emergency
    // contacts. None of that is wired up - we only simulate the delay and
    // show a confirmation.
    // --------------------------------------------------------------------
    setTimeout(() => {
      this.shared.set(true);
      this.snackbar.open(this.i18n.translate('sos.shared'), undefined, { duration: 4000 });
    }, 600);
  }
}
