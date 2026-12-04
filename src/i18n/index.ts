import es from '../../lang_es.json';
import en from '../../lang_en.json';
import de from '../../lang_de.json';
import fr from '../../lang_fr.json';
import pt from '../../lang_pt.json';

export type LanguageCode = 'es' | 'en' | 'de' | 'fr' | 'pt';

const languages: Record<LanguageCode, Record<string, string>> = {
  es,
  en,
  de,
  fr,
  pt,
};

let currentLang: LanguageCode = 'es';

export function setLanguage(lang: LanguageCode) {
  if (languages[lang]) {
    currentLang = lang;
  }
}

export function getCurrentLanguage(): LanguageCode {
  return currentLang;
}

export function t(key: string, fallback?: string): string {
  const dict = languages[currentLang] || languages['es'];
  return dict[key] || fallback || key;
}
