import { Directive, ElementRef, Input, effect, inject } from '@angular/core';
import { TranslationService } from '../../core/i18n/translation.service';

/**
 * Attribute-form alternative to the `translate` pipe:
 *   <span appTranslate="nav.home"></span>
 *
 * Useful for the rare spots where binding through an attribute reads more
 * clearly than a pipe (e.g. dynamically-built strings from a service). Most
 * templates should still prefer `{{ 'key' | translate }}` for readability.
 */
@Directive({ selector: '[appTranslate]', standalone: true })
export class TranslateDirective {
  private readonly i18n = inject(TranslationService);
  private readonly el = inject(ElementRef<HTMLElement>);

  private key = '';
  private params?: Record<string, string | number>;

  @Input({ required: true }) set appTranslate(key: string) {
    this.key = key;
    this.render();
  }

  @Input() set appTranslateParams(params: Record<string, string | number> | undefined) {
    this.params = params;
    this.render();
  }

  constructor() {
    // Re-render whenever the active language changes.
    effect(() => {
      this.i18n.lang();
      this.render();
    });
  }

  private render(): void {
    if (!this.key) return;
    this.el.nativeElement.textContent = this.i18n.translate(this.key, this.params);
  }
}
