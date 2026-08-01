import { Component, Input, booleanAttribute } from '@angular/core';

/**
 * The core visual building block of the "Liquid Glass" design system: a
 * frosted, semi-transparent panel with a soft border and shadow. Used as
 * the base for dashboard tiles, trail cards, dialogs and form panels.
 *
 * `interactive` and `flush` use the `booleanAttribute` transform so they can
 * be used as bare attributes (`<app-glass-card interactive flush>`) the way
 * native HTML boolean attributes work - without it, a valueless attribute
 * would bind the string "" (falsy, but not actually `true`) instead of the
 * boolean `true`.
 */
@Component({
  selector: 'app-glass-card',
  standalone: true,
  template: `
    <div class="glass-card" [class.glass-card--interactive]="interactive" [class.glass-card--flush]="flush">
      <ng-content></ng-content>
    </div>
  `,
  styleUrl: './glass-card.scss',
})
export class GlassCard {
  /** Adds hover/press affordance for cards that act like buttons/links. */
  @Input({ transform: booleanAttribute }) interactive = false;
  /** Removes the default internal padding, for cards that manage their own layout (e.g. map). */
  @Input({ transform: booleanAttribute }) flush = false;
}
