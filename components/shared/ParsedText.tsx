import React, { useContext, createContext } from 'react';
import { useRouter, usePathname, Link } from '@/i18n/navigation';
import { useSidebarStore } from '@/store/useSidebarStore';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { getCombatCharacterNameId, parseFlagTarget } from '@/lib/utils';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

// 記錄當前所屬的 Trigger ID
export const TriggerContext = createContext<string | null>(null);

// 具備獨立主頁面的分類（可用於中鍵 / Ctrl+左鍵開新分頁）
const DETAIL_PAGE_CATEGORIES = new Set([
  'mission',
  'trigger',
  'position',
  'script',
  'combat',
  'battle',
  'flag',
  'character',
  'combatcharacter',
  'book',
  'equip',
  'special',
  'misc',
  'free',
  'talent',
  'effect',
  'groupstat',
  'time',
  'achievement',
  'end',
  'dead'
]);

export function ParsedText({ text }: { text: string }) {
  const router = useRouter();
  const pathname = usePathname() || '';
  const currentTriggerId = useContext(TriggerContext);
  const { translateTerm, translateParagraph, translateTermWithParam } = useAppTranslation();

  if (!text) return null;

  // 匹配 [%條件式%] 或 [*翻譯參照*]
  const regexPart = /(\[%[\s\S]*?%\]|\[\*[\s\S]*?\*\]|\[#[\s\S]*?#\])/g;
  const regexLabel = /^Label\.(\w+)?(?:,(.+))?$/;
  const parts = text.split(regexPart);

  return (
    <>
      {parts.map((part, index) => {
        // 條件式加底
        if (part.startsWith('[%') && part.endsWith('%]')) {
          const content = part.slice(2, -2);
          return (
            <span key={index} className='inline-block px-1 mx-0.5 text-sm/[22.25px] font-semibold rounded bg-amber-600/10'>
              {/* 遞迴處理內部文字 */}
              <ParsedText text={content} />
            </span>
          );
        }

        // 加框
        if (part.startsWith('[#') && part.endsWith('#]')) {
          const content = part.slice(2, -2);
          return (
            <span key={index} className='inline-block px-1 mx-0.5 text-sm/[20.75px] border rounded'>
              {/* 遞迴處理內部文字 */}
              <ParsedText text={content} />
            </span>
          );
        }

        // 用詞翻譯
        else if (part.startsWith('[*') && part.endsWith('*]')) {
          const content = part.slice(2, -2);
          const match = content.match(regexLabel);
          const category = match?.[1];
          const targetId = match ? (match[2] ?? '').split(',')[0] : '';

          const translatePart = category === 'CombatCharacter' && targetId ? `[*Label.CombatCharacter,${getCombatCharacterNameId(targetId)}*]` : part;
          const translated = translateParagraph(translatePart, 0);
          const baseKey = content.split(',')[0].trim();
          let contentNode: React.ReactNode;

          if (translated === content || translated === baseKey) {
            contentNode = (
              <span className='text-destructive text-xs bg-destructive/10 px-1 rounded' title='Missing translation'>
                {part}
              </span>
            );
          } else {
            contentNode = translated;
          }

          // 處理額外標籤
          if (match && category) {

            // 是否為連結
            let isLink = true;
            let isPageNav = false;
            let isHashNav = false;
            let isNewWindow = false;
            let href = '';

            const inEventPage = pathname.endsWith('/event');
            const inRandomPage = pathname.endsWith('/random');

            // 側邊欄對應的實際分類與 ID
            let sidebarCategory = category;
            let sidebarTargetId = targetId;

            switch (category) {
              case 'Stat':
              case 'Enemy':
              case 'Story':
              case 'Place':
              case 'BattleSkill':
                isLink = false;
                break;
              case 'Script':
              case 'Combat':
              case 'Battle':
                href = `/${category.toLowerCase()}/${targetId}`;
                if (inEventPage || inRandomPage) {
                  isHashNav = true;
                } else {
                  isPageNav = true;
                }
                break;
              case 'Trigger':
                href = `/${category.toLowerCase()}/${targetId}`;
                if (inEventPage) {
                  isHashNav = true;
                } else {
                  isPageNav = true;
                  isNewWindow = inRandomPage;
                }
                break;
              case 'Position':
                href = `/${category.toLowerCase()}/${targetId}`;
                if (inRandomPage) {
                  isHashNav = true;
                } else {
                  isPageNav = true;
                  isNewWindow = inEventPage;
                }
                break;
              case 'Free':
              case 'Mission':
                href = `/${category.toLowerCase()}/${targetId}`;
                isPageNav = true;
                isHashNav = inEventPage || inRandomPage;
                break;
              case 'Page':
                isPageNav = true;
                href = `/${targetId.toLowerCase()}`;
                break;
              case 'Buff':
              case 'Debuff':
              case 'Support':
                sidebarCategory = 'Effect';
                sidebarTargetId = targetId.split('.')[0];
                break;
              case 'Flag':
              case 'RelationshipFlag': {
                sidebarCategory = 'Flag';
                const { flagId, scenarioIndex, normalizedId } = parseFlagTarget(targetId);
                sidebarTargetId = normalizedId;
                if (flagId) {
                  href = scenarioIndex !== null ? `/flag/${flagId}#${scenarioIndex}` : `/flag/${flagId}`;
                }
                break;
              }
              case 'Relationship':
                sidebarCategory = 'Character';
                break;
            }

            // 側邊欄類別若具備主頁面，也設定對應 href 以支援中鍵 / Ctrl+左鍵開新分頁
            if (isLink && !href && sidebarTargetId && DETAIL_PAGE_CATEGORIES.has(sidebarCategory.toLowerCase())) {
              href = `/${sidebarCategory.toLowerCase()}/${sidebarTargetId}`;
            }

            // 只有emoji -> 找不到用詞
            if (translated == translateTerm(`LabelIcon.${category}`)) {
              if (category === 'Effect') {
                contentNode = `${translated}${targetId}`;
              } else {
                contentNode = `${translated}${translateTermWithParam('Web.Unknown', `Web.Label.${category}`)}(${targetId.split('.')[0]})`;
                isLink = false;
              }
            }

            // 設定點擊事件
            const handleClick = (e: React.MouseEvent) => {
              // 選取文字時不觸發跳轉
              if (typeof window !== 'undefined') {
                const selection = window.getSelection();
                if (selection && !selection.isCollapsed) {
                  const currentTarget = e.currentTarget as Node;

                  // 檢查選取範圍是否重疊或包含當前被點擊的節點
                  const isTargetSelected =
                    (typeof selection.containsNode === 'function' && selection.containsNode(currentTarget, true)) ||
                    currentTarget.contains(selection.anchorNode) ||
                    currentTarget.contains(selection.focusNode);

                  if (isTargetSelected) {
                    e.preventDefault();
                    return;
                  }
                }
              }

              // 阻止事件冒泡（避免影響外層可折疊區塊）
              e.stopPropagation();

              // 允許原生的新分頁行為 (Ctrl+Click, Cmd+Click, 中鍵等) 不被覆寫
              if (href && (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0)) {
                return;
              }

              // 側邊欄狀態
              const sidebarState = useSidebarStore.getState();
              const sidebarParams = sidebarState.isOpen && sidebarState.category && sidebarState.id ? `?sidebar=${sidebarState.category}&sidebarId=${sidebarState.id}` : '';

              if (isHashNav) {
                e.preventDefault();
                const currentParams = new URLSearchParams(window.location.search);
                currentParams.set('cat', category);
                if (currentTriggerId) currentParams.set('from', currentTriggerId);

                const newUrl = `${window.location.pathname}?${currentParams.toString()}#${targetId}`;
                window.history.pushState(null, '', newUrl);
                window.dispatchEvent(new HashChangeEvent('hashchange'));
                return;
              }

              if (isPageNav) {
                e.preventDefault();
                if (isNewWindow) {
                  const resolvedHref = e.currentTarget.getAttribute('href') || href;
                  window.open(`${resolvedHref}${sidebarParams}`, '_blank');
                } else {
                  router.push(`${href}${sidebarParams}`);
                }
                return;
              }

              // 左鍵開啟側邊欄（阻止 <Link> 預設導頁）
              if (isLink) {
                e.preventDefault();
                sidebarState.openSidebar(sidebarCategory, sidebarTargetId);
              }
            };

            const categoryAlias: { [key: string]: string } = {
              Talent: 'PlayerTalent',
              Dead: 'Library',
              End: 'Library',
              Achievement: 'Library',
              Effect: 'CombatSkill',
              Buff: 'CombatSkill',
              Debuff: 'CombatSkill',
              Support: 'CombatSkill',
              Free: 'Script',
              Relationship: 'Character',
              RelationshipFlag: 'Flag'
            };
            const i18nCategory = categoryAlias[category] || category;

            let tipName = '';
            let tipDesc = '';
            switch (i18nCategory) {
              case 'Flag':
                const targetIds = targetId.split('.');
                const flagId = targetIds[0];
                const flagPhase = targetIds[1] ?? '0';

                tipName = translateTerm(`Flag.${flagId}.${flagPhase}`, undefined, 0) + ` (${flagId})`;
                const baseDesc = translateTerm(`Flag.${flagId}.${flagPhase}.Desc`, undefined, 0);

                const valLines: string[] = [];
                const maxGaps = 3;

                let missCount = 0;
                for (let i = -1; missCount < maxGaps; i--) {
                  const valDef = translateTerm(`Flag.${flagId}.${flagPhase}.${i}`, undefined, 0);
                  if (valDef) {
                    valLines.unshift(`${i}: ${valDef}`);
                    missCount = 0;
                  } else {
                    missCount++;
                  }
                }
                missCount = 0;
                for (let i = 0; missCount < maxGaps; i++) {
                  const valDef = translateTerm(`Flag.${flagId}.${flagPhase}.${i}`, undefined, 0);
                  if (valDef) {
                    valLines.push(`${i}: ${valDef}`);
                    missCount = 0;
                  } else {
                    missCount++;
                  }
                }
                tipDesc = [baseDesc, ...valLines].filter(Boolean).join('\n').trim();
                break;
              case 'GroupStat':
                tipName = translateTerm(`GroupStat.${targetId}`, undefined, 0);
                tipDesc = translateTerm(`GroupStat.${targetId}.Desc`, undefined, 0);
                break;
              case 'Time':
                tipName =
                  (translateTerm(`Time.Name.${targetId}`, undefined, 0) ||
                    translateTerm(`Trigger.Name.${targetId}`, undefined, 0) ||
                    translateTerm(`Script.Name.${targetId.toLowerCase()}`, undefined, 0)) + ` (${targetId})`;
                break;
              case 'Position':
                tipName = translateTerm(`Position.Action.${targetId}`, undefined, 0) + ` (${targetId})`;
                break;
              case 'Library':
                tipName = translateTerm(`${i18nCategory}.Title.${targetId}`, undefined, 0) + ` (${targetId})`;
                tipDesc = translateTerm(`${i18nCategory}.Desc.${targetId}`, undefined, 0);
                break;
              case 'Character':
                tipName = translateTerm(`${i18nCategory}.${targetId}`, undefined, 0) + ` (${targetId})`;
                break;
              case 'CombatCharacter': {
                const ccNameId = getCombatCharacterNameId(targetId);
                const ccName = translateTerm(`CombatCharacter.Name.${ccNameId}`, undefined, 0);
                tipName = ccName ? `${ccName} (${targetId})` : targetId;
                break;
              }
              case 'Stat':
              case 'Story':
              case 'Place':
              case 'Enemy':
              case 'Page':
                break;
              default:
                tipName = translateTerm(`${i18nCategory}.Name.${targetId}`, undefined, 1) + ` (${targetId})`;
                tipDesc = translateTerm(`${i18nCategory}.Desc.${targetId}`, undefined, 0);
                break;
            }

            const className = `inline-flex items-center font-semibold text-inherit transition-colors hover:text-current/80 ${isLink ? 'cursor-pointer' : ''}`;
            let triggerContent;

            if (isLink && isPageNav) {
              triggerContent = (
                <Link href={href} target={isNewWindow ? '_blank' : undefined} prefetch={false} onClick={handleClick} className={className}>
                  {contentNode}
                </Link>
              );
            } else if (isLink && (isHashNav || href)) {
              triggerContent = (
                <Link href={href} prefetch={false} onClick={handleClick} className={className}>
                  {contentNode}
                </Link>
              );
            } else {
              triggerContent = (
                <span onClick={isLink ? handleClick : undefined} role={isLink ? 'button' : undefined} tabIndex={isLink ? 0 : undefined} className={className}>
                  {contentNode}
                </span>
              );
            }

            return (
              <HoverCard key={index} openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild>{triggerContent}</HoverCardTrigger>
                {(tipName || tipDesc) && (
                  <HoverCardContent className='w-80 z-50 flex flex-col gap-1.5' align='start' sideOffset={4}>
                    {tipName && <div className='font-bold text-sm text-foreground'>{tipName}</div>}
                    {tipDesc && <div className='text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap font-mixed overflow-hidden'>{tipDesc}</div>}
                  </HoverCardContent>
                )}
              </HoverCard>
            );
          }

          // 標籤以外用詞
          return <React.Fragment key={index}>{contentNode}</React.Fragment>;
        }

        // 普通文字
        return (
          <span key={index}>
            {part.split(/(?:\r?\n|\\n)/).map((line, i, arr) => (
              <React.Fragment key={i}>
                {line}
                {i < arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </span>
        );
      })}
    </>
  );
}
