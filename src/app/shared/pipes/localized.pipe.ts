import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslationService } from '../../core/i18n/translation.service';
import { LocalizedText } from '../../core/models/i18n.model';

/**
 * Selects the right language out of a bilingual *content* object
 * (`{ en, ka }`), as opposed to `translate` which looks up UI copy by key.
 * Used for mock/demo data: trail names, regions, weather region labels, etc.
 */
@Pipe({ name: 'localized', standalone: true, pure: false })
export class LocalizedPipe implements PipeTransform {
  private readonly i18n = inject(TranslationService);

  transform(value: LocalizedText | null | undefined): string {
    if (!value) return '';
    return value[this.i18n.lang()] ?? value.en;
  }
}
