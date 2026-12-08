import { getCombatCharacterNameId } from '@/lib/utils';

export type DetailCategory =
  | 'achievement'
  | 'battle'
  | 'book'
  | 'character'
  | 'combat'
  | 'combatcharacter'
  | 'dead'
  | 'effect'
  | 'end'
  | 'equip'
  | 'flag'
  | 'free'
  | 'groupstat'
  | 'misc'
  | 'mission'
  | 'position'
  | 'script'
  | 'special'
  | 'talent'
  | 'time'
  | 'trigger';

export interface DetailTranslator {
  translateTerm: (text: string, params?: Record<string, string | number | Date>, defaultText?: number, nest?: boolean) => string;
  translateTermWithParam: (text: string, param: string, defaultText?: number) => string;
}

export interface DetailCategoryMetaConfig {
  /** 對應 `Web.Label.*` 的翻譯鍵 */
  labelKey: string;
  /** 傳給 `Web.Info` / `Web.List` 的參數名稱 */
  infoParam: string;
  /** 返回列表頁的路徑 */
  listPath: string;
  /** 標題與 <h1> 是否附帶 `(id)` 以區分同名條目並利於代碼檢索 */
  includeIdInTitle: boolean;
  /** 依優先序取得條目名稱的翻譯鍵 */
  getNameKeys: (id: string) => string[];
  /** 依優先序取得條目描述的翻譯鍵 */
  getDescKeys?: (id: string) => string[];
}

export const DETAIL_CATEGORY_CONFIG: Record<DetailCategory, DetailCategoryMetaConfig> = {
  achievement: {
    labelKey: 'Web.Label.Achievement',
    infoParam: 'Achievement',
    listPath: '/achievement',
    includeIdInTitle: false,
    getNameKeys: (id) => [`Library.Title.${id}`],
    getDescKeys: (id) => [`Library.Desc.${id}`]
  },
  battle: {
    labelKey: 'Web.Label.Battle',
    infoParam: 'Battle',
    listPath: '/battle',
    includeIdInTitle: true,
    getNameKeys: (id) => [`Battle.Name.${id}`],
    getDescKeys: (id) => [`Battle.Desc.${id}`]
  },
  book: {
    labelKey: 'Web.Label.Book',
    infoParam: 'Book',
    listPath: '/book',
    includeIdInTitle: false,
    getNameKeys: (id) => [`Book.Name.${id}`],
    getDescKeys: (id) => [`Book.Desc.${id}`]
  },
  character: {
    labelKey: 'Web.Label.Character',
    infoParam: 'Character',
    listPath: '/character',
    includeIdInTitle: false,
    getNameKeys: (id) => [`Character.${id}`],
    getDescKeys: (id) => [`CharacterIntro0.${id}`]
  },
  combat: {
    labelKey: 'Web.Label.Combat',
    infoParam: 'Combat',
    listPath: '/combat',
    includeIdInTitle: true,
    getNameKeys: (id) => [`Combat.Name.${id}`],
    getDescKeys: (id) => [`Combat.Desc.${id}`]
  },
  combatcharacter: {
    labelKey: 'Web.Label.CombatCharacter',
    infoParam: 'CombatCharacter',
    listPath: '/combatcharacter',
    includeIdInTitle: true,
    getNameKeys: (id) => [`CombatCharacter.Name.${getCombatCharacterNameId(id)}`]
  },
  dead: {
    labelKey: 'Web.Label.Dead',
    infoParam: 'Dead',
    listPath: '/dead',
    includeIdInTitle: false,
    getNameKeys: (id) => [`Library.Title.${id}`],
    getDescKeys: (id) => [`Library.Desc.${id}`]
  },
  effect: {
    labelKey: 'Web.Label.Effect',
    infoParam: 'Effect',
    listPath: '/effect',
    includeIdInTitle: true,
    getNameKeys: (id) => [`CombatSkill.Name.${id}`],
    getDescKeys: (id) => [`CombatSkill.Desc.${id}`]
  },
  end: {
    labelKey: 'Web.Label.End',
    infoParam: 'End',
    listPath: '/end',
    includeIdInTitle: false,
    getNameKeys: (id) => [`Library.Title.${id}`],
    getDescKeys: (id) => [`Library.Desc.${id}`]
  },
  equip: {
    labelKey: 'Web.Label.Equip',
    infoParam: 'Equip',
    listPath: '/equip',
    includeIdInTitle: false,
    getNameKeys: (id) => [`Equip.Name.${id}`],
    getDescKeys: (id) => [`Equip.Desc.${id}`]
  },
  flag: {
    labelKey: 'Web.Label.Flag',
    infoParam: 'Flag',
    listPath: '/flag',
    includeIdInTitle: true,
    getNameKeys: (id) => [`Flag.${id}`],
    getDescKeys: (id) => [`Flag.${id}.Desc`]
  },
  free: {
    labelKey: 'Web.Label.Free',
    infoParam: 'Free',
    listPath: '/free',
    includeIdInTitle: false,
    getNameKeys: (id) => [`Script.Name.${id}`],
    getDescKeys: (id) => [`Script.Desc.${id}`]
  },
  groupstat: {
    labelKey: 'Web.Label.GroupStat',
    infoParam: 'GroupStat',
    listPath: '/groupstat',
    includeIdInTitle: false,
    getNameKeys: (id) => [`GroupStat.${id}`],
    getDescKeys: (id) => [`GroupStat.${id}.Desc`]
  },
  misc: {
    labelKey: 'Web.Label.Misc',
    infoParam: 'Misc',
    listPath: '/misc',
    includeIdInTitle: false,
    getNameKeys: (id) => [`Misc.Name.${id}`],
    getDescKeys: (id) => [`Misc.Desc.${id}`]
  },
  mission: {
    labelKey: 'Web.Label.Mission',
    infoParam: 'Mission',
    listPath: '/mission',
    includeIdInTitle: true,
    getNameKeys: (id) => [`Mission.Name.${id}`],
    getDescKeys: (id) => [`Mission.Desc.${id}`]
  },
  position: {
    labelKey: 'Web.Label.Position',
    infoParam: 'Position',
    listPath: '/position',
    includeIdInTitle: true,
    getNameKeys: (id) => [`Position.Action.${id}`]
  },
  script: {
    labelKey: 'Web.Label.Script',
    infoParam: 'Script',
    listPath: '/script',
    includeIdInTitle: true,
    getNameKeys: (id) => [`Script.Name.${id}`],
    getDescKeys: (id) => [`Script.Desc.${id}`]
  },
  special: {
    labelKey: 'Web.Label.Special',
    infoParam: 'Special',
    listPath: '/special',
    includeIdInTitle: false,
    getNameKeys: (id) => [`Special.Name.${id}`],
    getDescKeys: (id) => [`Special.Desc.${id}`]
  },
  talent: {
    labelKey: 'Web.Label.Talent',
    infoParam: 'Talent',
    listPath: '/talent',
    includeIdInTitle: false,
    getNameKeys: (id) => [`PlayerTalent.Name.${id}`],
    getDescKeys: (id) => [`PlayerTalent.Desc.${id}`]
  },
  time: {
    labelKey: 'Web.Label.Time',
    infoParam: 'Time',
    listPath: '/time',
    includeIdInTitle: true,
    getNameKeys: (id) => [`Time.Name.${id}`, `Trigger.Name.${id}`, `Script.Name.${id.toLowerCase()}`],
    getDescKeys: (id) => [`Time.Desc.${id}`, `Trigger.Desc.${id}`, `Script.Desc.${id.toLowerCase()}`]
  },
  trigger: {
    labelKey: 'Web.Label.Trigger',
    infoParam: 'Trigger',
    listPath: '/trigger',
    includeIdInTitle: true,
    getNameKeys: (id) => [`Trigger.Name.${id}`],
    getDescKeys: (id) => [`Trigger.Desc.${id}`]
  }
};

function safeTranslateTerm(translator: DetailTranslator, key: string, defaultText: number = 0): string {
  try {
    return translator.translateTerm(key, undefined, defaultText).trim();
  } catch {
    return '';
  }
}

function firstTranslated(translator: DetailTranslator, keys: string[] | undefined): string {
  if (!keys) return '';
  for (const key of keys) {
    const value = safeTranslateTerm(translator, key, 0);
    if (value) return value;
  }
  return '';
}

export interface ResolvedDetailMeta {
  categoryName: string;
  infoTitle: string;
  listPath: string;
  /** 原始翻譯名稱（若無翻譯則為空字串） */
  itemName: string;
  /** 頁面 <h1> 主標題（無翻譯時回退為 id） */
  headingTitle: string;
  /** 是否在 <h1> 後方附加 `(id)` 以確保語意唯一性 */
  showIdSuffix: boolean;
  /** 用於 <title> / og:title 的完整條目標題 */
  displayTitle: string;
  /** 原始翻譯描述（若無則為空字串） */
  rawDescription: string;
}

/**
 * 統一解析動態詳情頁的分類名稱、條目標題與描述文字。
 * 供伺服器端 `lib/seo.ts`（generateMetadata）與用戶端 `DetailPageHeader`（<h1>）共用。
 */
export function resolveDetailMeta(category: DetailCategory, id: string, translator: DetailTranslator): ResolvedDetailMeta {
  const config = DETAIL_CATEGORY_CONFIG[category];
  const categoryName = safeTranslateTerm(translator, config.labelKey, 2);
  const infoTitle = (() => {
    try {
      return translator.translateTermWithParam('Web.Info', config.infoParam, 2).trim();
    } catch {
      return categoryName;
    }
  })();

  const itemName = firstTranslated(translator, config.getNameKeys(id));
  const headingTitle = itemName || id;
  const showIdSuffix = Boolean(config.includeIdInTitle && itemName && itemName !== id);
  const displayTitle = showIdSuffix ? `${itemName} (${id})` : headingTitle;
  const rawDescription = firstTranslated(translator, config.getDescKeys?.(id));

  return {
    categoryName,
    infoTitle,
    listPath: config.listPath,
    itemName,
    headingTitle,
    showIdSuffix,
    displayTitle,
    rawDescription
  };
}
