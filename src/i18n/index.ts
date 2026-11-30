import { SITE } from '@/data/site';
import { zh, type I18nKey } from './zh';
import { en } from './en';

export type Locale = 'zh-CN' | 'en';
export type { I18nKey };

export const DEFAULT_LOCALE: Locale = 'zh-CN';

const DICTIONARIES: Record<Locale, Record<I18nKey, string>> = {
  'zh-CN': zh,
  en,
};

export function normalizeLocale(input: string | null | undefined): Locale {
  if (!input) return DEFAULT_LOCALE;
  const lower = input.toLowerCase();
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  if (lower === 'zh-cn' || lower.startsWith('zh')) return 'zh-CN';
  return DEFAULT_LOCALE;
}

export function getLocale(): Locale {
  return normalizeLocale(SITE.i18n.defaultLocale);
}

/**
 * Translate a UI key using explicit locale (build-time owner i18n).
 */
export function t(
  locale: Locale,
  key: I18nKey,
  params?: Record<string, string | number>
): string {
  const dict = DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
  let template = dict[key] ?? DICTIONARIES[DEFAULT_LOCALE][key] ?? key;
  if (!params) return template;
  for (const [k, v] of Object.entries(params)) {
    template = template.replaceAll(`{${k}}`, String(v));
  }
  return template;
}

/**
 * Translate a UI key using the site owner's configured `SITE.i18n.defaultLocale`.
 */
export function tt(
  key: I18nKey,
  params?: Record<string, string | number>
): string {
  return t(getLocale(), key, params);
}
