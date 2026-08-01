import { Component, inject } from '@angular/core';
import { TranslationService } from '../../../core/i18n/translation.service';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  template: `
    <button
      type="button"
      class="lang-switch"
      (click)="i18n.toggleLang()"
      aria-label="Switch language / ენის შეცვლა"
    >
      <span class="lang-switch__option" [class.lang-switch__option--active]="i18n.lang() === 'ka'">GE</span>
      <span class="lang-switch__divider">/</span>
      <span class="lang-switch__option" [class.lang-switch__option--active]="i18n.lang() === 'en'">EN</span>
    </button>
  `,
  styleUrl: './language-switcher.scss',
})
export class LanguageSwitcher {
  protected readonly i18n = inject(TranslationService);
}
