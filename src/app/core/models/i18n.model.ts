/** The two supported UI languages. WildTrail never translates its own name. */
export type Lang = 'en' | 'ka';

/**
 * Bilingual piece of *content* (as opposed to UI chrome, which goes through
 * TranslationService + the `translate` pipe). Mock data such as trail names
 * and descriptions carries both languages directly on the model instead of
 * living in the global translation JSON files, since it's demo data rather
 * than application UI text.
 */
export interface LocalizedText {
  en: string;
  ka: string;
}
