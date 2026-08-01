import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { SosDialog } from './sos-dialog';

/**
 * Always-visible emergency entry point, rendered once in MainLayout so it
 * floats above every screen in the app. Deliberately uses the palette's
 * reserved warning color - the ONLY place in the app that should.
 */
@Component({
  selector: 'app-sos-button',
  standalone: true,
  imports: [MatIconModule, TranslatePipe],
  template: `
    <button type="button" class="sos-fab" (click)="open()" [attr.aria-label]="'sos.button' | translate">
      <mat-icon>warning</mat-icon>
      <span>{{ 'sos.button' | translate }}</span>
    </button>
  `,
  styleUrl: './sos-button.scss',
})
export class SosButton {
  private readonly dialog = inject(MatDialog);

  open(): void {
    this.dialog.open(SosDialog, {
      panelClass: 'wt-glass-dialog-panel',
      maxWidth: '420px',
      width: '92vw',
      autoFocus: false,
    });
  }
}
