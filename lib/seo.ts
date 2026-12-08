import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { createAppTranslator } from '@/hooks/useAppTranslation';
import { routing } from '@/i18n/routing';
import { DETAIL_CATEGORY_CONFIG, resolveDetailMeta, type DetailCategory } from '@/lib/detail-meta';

export const SITE_URL = 'https://mortal.eraser.moe';

// 將內部路由語系代碼對應至標準 BCP 47 語系標籤（供 hreflang / sitemap 使用）
export const HREFLANG_MAP: Record<string, string> = {
  'zh-tw': 'zh-Hant',
  'zh-cn': 'zh-Hans',
  kr: 'ko',
  jp: 'ja'
};

// 將內部路由語系代碼對應至 Open Graph 語系標籤
export const OG_LOCALE_MAP: Record<string, string> = {
  'zh-tw': 'zh_TW',
  'zh-cn': 'zh_CN',
  kr: 'ko_KR',
  jp: 'ja_JP'
};

export function normalizeLocale(locale?: string): string {
  return locale && hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
}

/**
 * 清理描述文字：移除換行與多餘空白並限制字數
 */
export function sanitizeMetaDescription(text: string, maxLength = 160): string {
  const normalized = text.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

function normalizeRoutePath(routePath: string): string {
  if (!routePath || routePath === '/') return '';
  const withLeadingSlash = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash.slice(0, -1) : withLeadingSlash;
}

/**
 * 產生該路徑的 canonical 與全語系 hreflang（含 x-default）
 */
export function buildAlternates(locale: string, routePath: string): NonNullable<Metadata['alternates']> {
  const safeLocale = normalizeLocale(locale);
  const normalizedPath = normalizeRoutePath(routePath);

  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    const hreflang = HREFLANG_MAP[loc] ?? loc;
    languages[hreflang] = `${SITE_URL}/${loc}${normalizedPath}`;
  }
  languages['x-default'] = `${SITE_URL}/${routing.defaultLocale}${normalizedPath}`;

  return {
    canonical: `${SITE_URL}/${safeLocale}${normalizedPath}`,
    languages
  };
}

function buildOpenGraphLocales(locale: string): { locale: string; alternateLocale: string[] } {
  const safeLocale = normalizeLocale(locale);
  const currentOgLocale = OG_LOCALE_MAP[safeLocale] ?? safeLocale;
  const alternateLocale = routing.locales
    .filter((loc) => loc !== safeLocale)
    .map((loc) => OG_LOCALE_MAP[loc] ?? loc);

  return { locale: currentOgLocale, alternateLocale };
}

async function getSiteContext(locale: string) {
  const safeLocale = normalizeLocale(locale);
  const t = await getTranslations({ locale: safeLocale });
  const translator = createAppTranslator(t);

  const siteTitle = t.has('Web.SiteTitle') ? t('Web.SiteTitle') : 'Mortal Web Database';
  const siteDescription =
    (t.has('Web.SiteDescription') ? translator.translateTerm('Web.SiteDescription', undefined, 0) : '') ||
    (t.has('About.introduction.0') ? t('About.introduction.0') : '');

  return { locale: safeLocale, t, translator, siteTitle, siteDescription: sanitizeMetaDescription(siteDescription) };
}

export interface CreatePageMetadataOptions {
  locale: string;
  routePath: string;
  /** 傳給 Next.js <title> 的設定（可為字串或 template 物件） */
  title: Metadata['title'];
  /** 供 og:title 與 twitter:title 使用的完整標題字串 */
  fullTitle: string;
  description: string;
  siteTitle: string;
  ogType?: 'website' | 'article';
  includeAlternates?: boolean;
  includeMetadataBase?: boolean;
}

/**
 * 共用的 Metadata 組裝核心函式
 */
export function createPageMetadata({
  locale,
  routePath,
  title,
  fullTitle,
  description,
  siteTitle,
  ogType = 'website',
  includeAlternates = true,
  includeMetadataBase = false
}: CreatePageMetadataOptions): Metadata {
  const safeLocale = normalizeLocale(locale);
  const normalizedPath = normalizeRoutePath(routePath);
  const canonicalUrl = `${SITE_URL}/${safeLocale}${normalizedPath}`;
  const cleanDescription = sanitizeMetaDescription(description);
  const ogLocales = buildOpenGraphLocales(safeLocale);

  return {
    ...(includeMetadataBase ? { metadataBase: new URL(SITE_URL) } : {}),
    title,
    description: cleanDescription,
    ...(includeAlternates ? { alternates: buildAlternates(safeLocale, normalizedPath) } : {}),
    openGraph: {
      type: ogType,
      url: canonicalUrl,
      siteName: siteTitle,
      title: fullTitle,
      description: cleanDescription,
      locale: ogLocales.locale,
      alternateLocale: ogLocales.alternateLocale
    },
    twitter: {
      card: 'summary',
      title: fullTitle,
      description: cleanDescription
    }
  };
}

/**
 * 根語系 Layout（app/[locale]/layout.tsx）共用 Metadata
 */
export async function buildRootMetadata(locale: string): Promise<Metadata> {
  const ctx = await getSiteContext(locale);
  const introDesc = ctx.t.has('About.introduction.0') ? sanitizeMetaDescription(ctx.t('About.introduction.0')) : ctx.siteDescription;

  return createPageMetadata({
    locale: ctx.locale,
    routePath: '',
    title: {
      template: `%s - ${ctx.siteTitle}`,
      default: ctx.siteTitle
    },
    fullTitle: ctx.siteTitle,
    description: introDesc || ctx.siteDescription,
    siteTitle: ctx.siteTitle,
    includeAlternates: false,
    includeMetadataBase: true
  });
}

/**
 * 首頁（app/[locale]/page.tsx）Metadata
 */
export async function buildHomeMetadata(locale: string): Promise<Metadata> {
  const ctx = await getSiteContext(locale);
  const introDesc = ctx.t.has('About.introduction.0') ? sanitizeMetaDescription(ctx.t('About.introduction.0')) : ctx.siteDescription;

  return createPageMetadata({
    locale: ctx.locale,
    routePath: '',
    title: {
      absolute: ctx.siteTitle
    },
    fullTitle: ctx.siteTitle,
    description: introDesc || ctx.siteDescription,
    siteTitle: ctx.siteTitle
  });
}

/**
 * 靜態頁面（about / event / random / updatelog）Metadata
 */
export async function buildStaticPageMetadata(options: {
  locale: string;
  routePath: string;
  titleKey: string;
  descriptionKey?: string;
}): Promise<Metadata> {
  const ctx = await getSiteContext(options.locale);
  const pageTitle = ctx.translator.translateTerm(options.titleKey, undefined, 2);
  const customDesc = options.descriptionKey ? ctx.translator.translateTerm(options.descriptionKey, undefined, 0) : '';
  const description = customDesc || `${pageTitle} - ${ctx.siteTitle}${ctx.siteDescription ? ` | ${ctx.siteDescription}` : ''}`;

  return createPageMetadata({
    locale: ctx.locale,
    routePath: options.routePath,
    title: pageTitle,
    fullTitle: `${pageTitle} - ${ctx.siteTitle}`,
    description,
    siteTitle: ctx.siteTitle
  });
}

/**
 * 分類列表頁 Layout（app/[locale]/<category>/layout.tsx）Metadata
 */
export async function buildCategoryMetadata(options: {
  locale: string;
  category: DetailCategory;
}): Promise<Metadata> {
  const ctx = await getSiteContext(options.locale);
  const config = DETAIL_CATEGORY_CONFIG[options.category];
  const categoryName = ctx.translator.translateTerm(config.labelKey, undefined, 2);
  const listTitle = ctx.translator.translateTermWithParam('Web.List', config.infoParam, 2);
  const description = `${listTitle} - ${ctx.siteTitle}${ctx.siteDescription ? ` | ${ctx.siteDescription}` : ''}`;

  return createPageMetadata({
    locale: ctx.locale,
    routePath: config.listPath,
    title: {
      template: `%s - ${categoryName} - ${ctx.siteTitle}`,
      default: categoryName
    },
    fullTitle: `${categoryName} - ${ctx.siteTitle}`,
    description,
    siteTitle: ctx.siteTitle
  });
}

/**
 * 動態詳情頁 Layout（app/[locale]/<category>/[id]/layout.tsx）Metadata
 */
export async function buildDetailMetadata(options: {
  locale: string;
  category: DetailCategory;
  id: string;
}): Promise<Metadata> {
  const ctx = await getSiteContext(options.locale);
  const detail = resolveDetailMeta(options.category, options.id, ctx.translator);
  const fullTitle = `${detail.displayTitle} - ${detail.categoryName} - ${ctx.siteTitle}`;
  const routePath = `${detail.listPath}/${encodeURIComponent(options.id)}`;

  const description = detail.rawDescription
    ? detail.itemName && detail.rawDescription.includes(detail.itemName)
      ? detail.rawDescription
      : `${detail.displayTitle} - ${detail.rawDescription}`
    : `${detail.displayTitle} - ${detail.infoTitle} | ${ctx.siteTitle}${ctx.siteDescription ? ` - ${ctx.siteDescription}` : ''}`;

  return createPageMetadata({
    locale: ctx.locale,
    routePath,
    title: detail.displayTitle,
    fullTitle,
    description,
    siteTitle: ctx.siteTitle,
    ogType: 'article'
  });
}
