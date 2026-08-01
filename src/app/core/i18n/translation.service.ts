import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Lang } from '../models/i18n.model';

const STORAGE_KEY = 'wildtrail_lang';
const SUPPORTED: Lang[] = ['en', 'ka'];

type TranslationDict = Record<string, unknown>;

/**
 * Runtime i18n service used instead of @angular/localize, so the whole app
 * ships as a single build (required for a GitHub Pages deployment with no
 * server-side locale negotiation).
 *
 * Translations live in assets/i18n/en.json and assets/i18n/ka.json and are
 * loaded once via an APP_INITIALIZER (see app.config.ts) so the very first
 * paint of the app already has the right language - no flash of translation
 * keys.
 */
@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly dictionaries = signal<Record<Lang, TranslationDict>>({ en: {}, ka: {} });
  private readonly _lang = signal<Lang>('ka'); // Georgian is the default per spec
  private readonly _ready = signal(false);

  readonly lang = this._lang.asReadonly();
  readonly ready = this._ready.asReadonly();
  readonly isGeorgian = computed(() => this._lang() === 'ka');

  constructor(private readonly http: HttpClient) {}

  /** Called once from APP_INITIALIZER. Loads both dictionaries and resolves the initial language. */
  async init(): Promise<void> {
    const [en, ka] = await Promise.all([
      firstValueFrom(this.http.get<TranslationDict>('assets/i18n/en.json')),
      firstValueFrom(this.http.get<TranslationDict>('assets/i18n/ka.json')),
    ]);
    this.dictionaries.set({ en: en ?? {}, ka: ka ?? {} });
    this._lang.set(this.resolveInitialLang());
    document.documentElement.lang = this._lang();
    this._ready.set(true);
  }

  setLang(lang: Lang): void {
    if (!SUPPORTED.includes(lang)) return;
    this._lang.set(lang);
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }

  toggleLang(): void {
    this.setLang(this._lang() === 'en' ? 'ka' : 'en');
  }

  /**
   * Looks up a dot-path key (e.g. "nav.home") in the current language,
   * falling back to English, then to the raw key itself so a missing
   * translation is at least visible/debuggable rather than blank.
   */
  translate(key: string, params?: Record<string, string | number>): string {
    const dicts = this.dictionaries();
    let value = this.lookup(dicts[this._lang()], key);
    if (value === undefined) value = this.lookup(dicts.en, key);
    if (value === undefined) return key;

    if (params) {
      for (const [param, replacement] of Object.entries(params)) {
        value = value.replace(new RegExp(`{{\\s*${param}\\s*}}`, 'g'), String(replacement));
      }
    }
    return value;
  }

  private resolveInitialLang(): Lang {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'ka') return saved;

    const browserLang = (navigator.language || '').toLowerCase();
    if (browserLang.startsWith('ka')) return 'ka';
    if (browserLang.startsWith('en')) return 'en';
    return 'ka'; // default per spec when browser language isn't supported
  }

  private lookup(dict: TranslationDict, path: string): string | undefined {
    const value = path
      .split('.')
      .reduce<unknown>((acc, part) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[part] : undefined), dict);
    return typeof value === 'string' ? value : undefined;
  }
}
