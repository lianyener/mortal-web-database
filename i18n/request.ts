import * as rootParams from 'next/root-params';
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ locale: explicitLocale }) => {
  const requested = explicitLocale ?? (await rootParams.locale());
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  // 動態載入對應語系的 JSON 檔案
  const localeData = (await import(`../public/locales/${locale}.json`)).default;

  return { locale, messages: localeData };
});
