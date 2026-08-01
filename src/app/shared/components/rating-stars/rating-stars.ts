import { Component, Input, computed, signal } from '@angular/core';

@Component({
  selector: 'app-rating-stars',
  standalone: true,
  template: `
    <span class="rating" [attr.aria-label]="ratingValue() + ' / 5'">
      @for (i of [0, 1, 2, 3, 4]; track i) {
        <svg viewBox="0 0 24 24" class="rating__star" [class.rating__star--filled]="i < Math.round(ratingValue())">
          <path d="M12 2.5l2.9 6.3 6.9.8-5.1 4.8 1.4 6.9L12 17.9l-6.1 3.4 1.4-6.9-5.1-4.8 6.9-.8L12 2.5z"/>
        </svg>
      }
      <span class="rating__value">{{ ratingValue().toFixed(1) }}</span>
    </span>
  `,
  styleUrl: './rating-stars.scss',
})
export class RatingStars {
  private readonly value = signal(0);
  protected readonly Math = Math;

  @Input({ required: true }) set rating(v: number) {
    this.value.set(v);
  }

  protected readonly ratingValue = computed(() => this.value());
}
