import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslationService } from '../../core/i18n/translation.service';

/**
 * `{{ 'nav.home' | translate }}` or with params: `{{ 'trails.count' | translate:{n: trails.length} }}`
 *
 * Marked impure so it re-evaluates on every change-detection pass. A pure
 * pipe would memoize on the (unchanging) key argument and never notice that
 * the *language signal* it reads internally has changed - a classic i18n
 * pipe gotcha. The app is small enough that the extra re-checks are free.
 */
@Pipe({ name: 'translate', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(TranslationService);

  transform(key: string | null | undefined, params?: Record<string, string | number>): string {
    if (!key) return '';
    return this.i18n.translate(key, params);
  }
}
