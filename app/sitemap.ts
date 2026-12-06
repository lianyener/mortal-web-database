import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';

import achievementData from '@/public/data/achievement/all.json';
import battleData from '@/public/data/battle/all.json';
import bookData from '@/public/data/book/all.json';
import characterData from '@/public/data/character/all.json';
import combatCharacterData from '@/public/data/combatcharacter/all.json';
import combatData from '@/public/data/combat/all.json';
import deadData from '@/public/data/dead/all.json';
import effectData from '@/public/data/effect/all.json';
import endData from '@/public/data/end/all.json';
import equipData from '@/public/data/equip/all.json';
import flagData from '@/public/data/flag/all.json';
import groupstatData from '@/public/data/groupstat/all.json';
import miscData from '@/public/data/misc/all.json';
import missionData from '@/public/data/mission/all.json';
import positionData from '@/public/data/position/all.json';
import scriptData from '@/public/data/script/index.json';
import freeData from '@/public/data/script/index_free.json';
import specialData from '@/public/data/special/all.json';
import talentData from '@/public/data/talent/all.json';
import timeData from '@/public/data/time/all.json';
import triggerData from '@/public/data/trigger/all.json';

export const dynamic = 'force-static';

const BASE_URL = 'https://mortal.eraser.moe';
const DATA_LAST_MODIFIED = new Date('2026-12-02');

// 將內部路由語系代碼對應至標準 BCP 47 語系標籤（供 hreflang 使用）
const HREFLANG_MAP: Record<string, string> = {
  'zh-tw': 'zh-Hant',
  'zh-cn': 'zh-Hans',
  kr: 'ko',
  jp: 'ja',
};

// 為單一路徑產生全語系 Sitemap 項目（含 alternates.languages）
function createLocalizedEntries(
  routePath: string,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] = 'weekly'
): MetadataRoute.Sitemap {
  // 建立各語系對應網址表
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    const hreflang = HREFLANG_MAP[locale] ?? locale;
    languages[hreflang] = `${BASE_URL}/${locale}${routePath}`;
  }

  // 為每個語系產生一筆獨立的 <url> 項目
  return routing.locales.map((locale) => ({
    url: `${BASE_URL}/${locale}${routePath}`,
    lastModified: DATA_LAST_MODIFIED,
    changeFrequency,
    priority,
    alternates: {
      languages,
    },
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  // 靜態與分類列表頁
  const staticRoutes = [
    { path: '', priority: 1.0, freq: 'weekly' as const },
    { path: '/event', priority: 0.9, freq: 'weekly' as const },
    { path: '/random', priority: 0.9, freq: 'weekly' as const },
    { path: '/achievement', priority: 0.8, freq: 'weekly' as const },
    { path: '/battle', priority: 0.8, freq: 'weekly' as const },
    { path: '/book', priority: 0.8, freq: 'weekly' as const },
    { path: '/character', priority: 0.8, freq: 'weekly' as const },
    { path: '/combatcharacter', priority: 0.8, freq: 'weekly' as const },
    { path: '/combat', priority: 0.8, freq: 'weekly' as const },
    { path: '/dead', priority: 0.8, freq: 'weekly' as const },
    { path: '/effect', priority: 0.8, freq: 'weekly' as const },
    { path: '/end', priority: 0.8, freq: 'weekly' as const },
    { path: '/equip', priority: 0.8, freq: 'weekly' as const },
    { path: '/flag', priority: 0.8, freq: 'weekly' as const },
    { path: '/free', priority: 0.8, freq: 'weekly' as const },
    { path: '/groupstat', priority: 0.8, freq: 'weekly' as const },
    { path: '/misc', priority: 0.8, freq: 'weekly' as const },
    { path: '/mission', priority: 0.8, freq: 'weekly' as const },
    { path: '/position', priority: 0.8, freq: 'weekly' as const },
    { path: '/script', priority: 0.8, freq: 'weekly' as const },
    { path: '/special', priority: 0.8, freq: 'weekly' as const },
    { path: '/talent', priority: 0.8, freq: 'weekly' as const },
    { path: '/time', priority: 0.8, freq: 'weekly' as const },
    { path: '/trigger', priority: 0.8, freq: 'weekly' as const },
    { path: '/about', priority: 0.3, freq: 'monthly' as const },
    { path: '/updatelog', priority: 0.3, freq: 'monthly' as const },
  ];

  const staticEntries = staticRoutes.flatMap((route) =>
    createLocalizedEntries(route.path, route.priority, route.freq)
  );

  // 動態條目資料對照表
  const dynamicDataMap: Record<string, Record<string, unknown>> = {
    achievement: achievementData,
    battle: battleData,
    book: bookData,
    character: characterData,
    combatcharacter: combatCharacterData,
    combat: combatData,
    dead: deadData,
    effect: effectData,
    end: endData,
    equip: equipData,
    free: freeData,
    flag: flagData,
    groupstat: groupstatData,
    misc: miscData,
    mission: missionData,
    position: positionData,
    special: specialData,
    script: scriptData,
    talent: talentData,
    time: timeData,
    trigger: triggerData,
  };

  // 動態條目頁
  const dynamicEntries = Object.entries(dynamicDataMap).flatMap(
    ([category, data]) =>
      Object.keys(data).flatMap((id) =>
        createLocalizedEntries(
          `/${category}/${encodeURIComponent(id)}`,
          0.6,
          'monthly'
        )
      )
  );

  return [
    ...staticEntries,
    ...dynamicEntries,
  ];
}