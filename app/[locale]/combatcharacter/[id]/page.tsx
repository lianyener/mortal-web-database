/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { TableProperties, Swords, Shield, Sparkles, Dices, Crosshair, Flame, Heart, Zap } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useItemDetail } from '@/hooks/queries/useItemDetail';
import { useSidebarStore } from '@/store/useSidebarStore';
import { getCombatCharacterNameId } from '@/lib/utils';
import { DataRelation } from '@/components/shared/DataRelation';
import { ParsedText } from '@/components/shared/ParsedText';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { Button } from '@/components/ui/button';

// 六維圖欄位 (由上方順時針排列，對照遊戲內狀態畫面)
const RADAR_STAT_KEYS = ['life', 'stamina', 'm-fist', 'm-projectile', 'm-sword', 'dexterity'] as const;

// 屬性列表 (上半)
const UPPER_STAT_KEYS = ['poison-value', 'paralysis-value', 'poison-resistance', 'paralysis-resistance', 'talking'] as const;

// 屬性列表 (下半，刻度呈現)
const LOWER_STAT_KEYS = ['disposition', 'behaviour', 'karma', 'training', 'internal'] as const;

// 戰鬥加總數值
const COMPUTED_TOP_STATS = [
  { key: 'combat-attack', icon: Swords },
  { key: 'combat-defence', icon: Shield },
  { key: 'combat-ultimate', icon: Sparkles },
  { key: 'combat-attack-dice', icon: Dices }
] as const;

const COMPUTED_BOTTOM_STATS = [
  { key: 'combat-weapon', icon: Crosshair },
  { key: 'combat-weapon-dice', icon: Flame }
] as const;

// 其他屬性
const OTHER_STAT_KEYS = [
  'base-defence',
  'weapon-hit-addition',
  'weapon-addition',
  'weapon-dice-addition',
  'attack-addition',
  'attack-dice-addition',
  'block-dodge-addition',
  'block-parry-addition',
  'attack-parry-addition',
  'ultimate-damage-rate',
  'defence-addition'
] as const;

// 行動權重順序
const ACTION_RATE_KEYS = ['curse', 'attack', 'weapon', 'ultimate', 'block'] as const;

// 取得 0~100 數值對應的分級翻譯鍵 (0~19 -> 01, 20~39 -> 02, ..., 80~100 -> 05)
function getStatLevelKey(key: string, value: number) {
  const level = Math.min(5, Math.max(1, Math.floor(value / 20) + 1));
  return `StatLevel.${key}0${level}`;
}

export default function CombatCharacterDetailClient() {
  return (
    <Suspense fallback={<div className='min-h-screen flex items-center justify-center text-muted-foreground tracking-widest animate-pulse'>Loading...</div>}>
      <CombatCharacterDetailContent />
    </Suspense>
  );
}

function CombatCharacterDetailContent() {
  const { translateTermWithParam } = useAppTranslation();
  const params = useParams();
  const id = params.id as string;
  const { data, isLoading, isError } = useItemDetail('combatcharacter', id);

  const isOpen = useSidebarStore((state) => state.isOpen);

  return (
    <main className={`min-h-screen bg-background text-foreground pb-20 transition-[padding] duration-300 ease-in-out ${isOpen ? 'md:pr-128 lg:pr-144' : ''}`}>
      {/* 頂部固定導覽列 */}
      <TopNavbar />

      {/* 主要閱讀區塊 */}
      <div className='max-w-5xl mx-auto px-6 space-y-6 transition-all duration-300'>
        {isLoading && <div className='text-center text-muted-foreground py-10 tracking-widest animate-pulse'>{translateTermWithParam('Web.Msg.Loading', 'CombatCharacter')}</div>}
        {isError && <div className='text-center text-destructive py-10 bg-destructive/10 rounded-md'>{translateTermWithParam('Web.Msg.LoadError', 'CombatCharacter')}</div>}

        {/* 詳細資料模式 */}
        {!isLoading && !isError && data ? <DataDetail data={data} id={id} /> : null}
        {!isLoading && !isError && !data && <div className='text-center text-muted-foreground py-10'>{translateTermWithParam('Web.Msg.NotFound', 'CombatCharacter')}</div>}
      </div>
    </main>
  );
}

// 詳細資料元件
function DataDetail({ data, id }: { data: any; id: string }) {
  const { translateTerm, translateTermWithParam } = useAppTranslation();

  const balanceStyles: Record<string, string> = {
    Boss: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30',
    Elite: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
    Mob: 'bg-muted text-muted-foreground border-border'
  };

  // 計算行動權重總和以便顯示比例
  const actionTotal = ACTION_RATE_KEYS.reduce((sum, key) => sum + (Number(data.actionRate?.[key]) || 0), 0);

  return (
    <div className='flex flex-col gap-8'>
      {/* 1. 基本資訊區塊 */}
      <div className='flex flex-col gap-4'>
        <div className='flex items-center justify-between border-b border-border/50 pb-2'>
          <h2 className='text-lg font-bold'>{translateTermWithParam('Web.Info', 'CombatCharacter')}</h2>
          <div className='flex items-center'>
            <Button asChild variant='outline' size='sm' className='h-8 px-2.5 text-xs'>
              <Link href='/combatcharacter'>
                <TableProperties className='mr-1.5 size-3.5 rotate-180 text-muted-foreground' />
                {translateTerm('Web.ReturnList')}
              </Link>
            </Button>
          </div>
        </div>
        <div className='p-5 border rounded-xl shadow-sm bg-card'>
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
            <div>
              <div className='text-xs text-muted-foreground mb-1'>{translateTerm('Web.Id')}</div>
              <div className='font-semibold font-mono text-foreground break-all'>{id}</div>
            </div>
            <div>
              <div className='text-xs text-muted-foreground mb-1'>{translateTerm('Web.Name')}</div>
              <div className='font-semibold text-foreground'>{translateTerm(`CombatCharacter.Name.${getCombatCharacterNameId(id)}`, undefined, 1)}</div>
            </div>
            <div>
              <div className='text-xs text-muted-foreground mb-1'>{translateTerm('PlayerStat.balance')}</div>
              <div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${balanceStyles[data.balance ?? ''] ?? balanceStyles.Mob}`}>
                  {data.balance ? translateTerm(`CombatStatBalance.${data.balance}`) : translateTerm('System.NA')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 屬性區塊 */}
      <div className='flex flex-col gap-4'>
        <h2 className='pb-2 text-lg font-bold border-b border-border/50'>{translateTerm('System.Title.Property')}</h2>
        <div className='p-5 sm:p-6 border rounded-xl shadow-sm bg-card space-y-6'>
          {/* 參照附圖的中間與右側排版 */}
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 items-center'>
            {/* 左側 (附圖中間)：六維圖 + computed 6 項 */}
            <div className='flex flex-col items-center gap-5'>
              <HexRadarChart data={data} />

              {/* computed 6 個值 (上排 4 + 下排 2 置中) */}
              {data.computed && (
                <div className='w-full max-w-md flex flex-col gap-2.5'>
                  <div className='grid grid-cols-2 sm:grid-cols-4 gap-2'>
                    {COMPUTED_TOP_STATS.map(({ key, icon: Icon }) => {
                      const desc = translateTerm(`PlayerStatDesc.${key}`, undefined, 0);
                      const withoutTalent = translateTerm('Web.Msg.WithoutTalent', undefined, 0);
                      const tooltip = [desc, withoutTalent].filter(Boolean).join('\n');
                      return (
                        <div key={key} title={tooltip || undefined} className='flex flex-col items-center gap-1 p-2 text-center'>
                          <div className='size-8 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center'>
                            <Icon className='size-6' />
                          </div>
                          <span className='text-sm text-muted-foreground leading-tight whitespace-nowrap'>{translateTerm(`PlayerStat.${key}`)}</span>
                          <span className='text-base font-bold font-mono leading-none text-amber-600 dark:text-amber-400'>{data.computed[key] ?? 0}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className='grid grid-cols-2 sm:grid-cols-4 gap-2'>
                    {COMPUTED_BOTTOM_STATS.map(({ key, icon: Icon }, idx) => {
                      const desc = translateTerm(`PlayerStatDesc.${key}`, undefined, 0);
                      const withoutTalent = translateTerm('Web.Msg.WithoutTalent', undefined, 0);
                      const tooltip = [desc, withoutTalent].filter(Boolean).join('\n');
                      return (
                        <div
                          key={key}
                          title={tooltip || undefined}
                          className={`flex flex-col items-center gap-1 p-2 text-center ${idx === 0 ? 'sm:col-start-2' : 'sm:col-start-3'}`}
                        >
                          <div className='size-8 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center'>
                            <Icon className='size-6' />
                          </div>
                          <span className='text-sm text-muted-foreground leading-tight whitespace-nowrap'>{translateTerm(`PlayerStat.${key}`)}</span>
                          <span className='text-base font-bold font-mono leading-none text-amber-600 dark:text-amber-400'>{data.computed[key] ?? 0}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 右側 (附圖右邊)：HP/SP + 屬性列表上半 + 屬性列表下半 */}
            <div className='flex flex-col gap-5'>
              {/* 血量 / 氣力 */}
              <div className='grid grid-cols-2 gap-3'>
                <div className='flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-muted/40 border border-border/50'>
                  <div className='flex items-center gap-2 text-sm text-muted-foreground font-medium'>
                    <Heart className='size-4 text-rose-500 shrink-0' />
                    <span>{translateTerm('PlayerStat.hp')}</span>
                  </div>
                  <span className='text-base font-bold font-mono text-foreground'>{data.hp ?? 0}</span>
                </div>
                <div className='flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-muted/40 border border-border/50'>
                  <div className='flex items-center gap-2 text-sm text-muted-foreground font-medium'>
                    <Zap className='size-4 text-amber-500 shrink-0' />
                    <span>{translateTerm('PlayerStat.sp')}</span>
                  </div>
                  <span className='text-base font-bold font-mono text-foreground'>{data.sp ?? 0}</span>
                </div>
              </div>

              <div className='border-t border-border/50' />

              {/* 屬性列表 (上半)：毒藥、麻痺、抗毒、抗麻、嘴力 */}
              <div className='space-y-3'>
                {UPPER_STAT_KEYS.map((key) => {
                  const val = Number(data[key]) || 0;
                  const pct = Math.min(100, Math.max(0, val));
                  const desc = translateTerm(`PlayerStatDesc.${key}`, undefined, 0);

                  return (
                    <div key={key} title={desc || undefined} className='flex items-center gap-3'>
                      <span className='text-sm text-muted-foreground w-16 shrink-0'>{translateTerm(`PlayerStat.${key}`)}</span>
                      <div className='flex-1 h-2.5 rounded-sm bg-muted overflow-hidden border border-border/40'>
                        <div className='h-full bg-primary/80 transition-all duration-300' style={{ width: `${pct}%` }} />
                      </div>
                      <span className='text-sm font-mono tabular-nums font-semibold text-foreground w-9 text-right shrink-0'>{val}</span>
                    </div>
                  );
                })}
              </div>

              <div className='border-t border-border/50' />

              {/* 屬性列表 (下半)：性情、處世、道德、修養、陰陽 */}
              <div className='space-y-3.5'>
                {LOWER_STAT_KEYS.map((key) => {
                  const val = Number(data[key]) || 0;
                  const pct = Math.min(100, Math.max(0, val));
                  const levelLabel = translateTerm(getStatLevelKey(key, val), undefined, 0);

                  return (
                    <div key={key} className='flex items-center gap-3'>
                      <span className='text-sm text-muted-foreground w-16 shrink-0'>{translateTerm(`PlayerStat.${key}`)}</span>
                      <div className='flex-1 px-1.5'>
                        <div className='relative h-5 flex items-center'>
                          {/* 刻度底線 */}
                          <div className='w-full h-0.5 bg-border relative'>
                            {[0, 20, 40, 60, 80, 100].map((tick) => (
                              <span key={tick} className='absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-px h-2 bg-muted-foreground/40' style={{ left: `${tick}%` }} />
                            ))}
                          </div>
                          {/* 數值指針 */}
                          <div className='absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-4 rounded-xs bg-primary shadow-xs ring-2 ring-card' style={{ left: `${pct}%` }} />
                        </div>
                      </div>
                      <div className='flex items-center gap-2 shrink-0 text-sm'>
                        <span className='font-mono tabular-nums font-semibold text-foreground w-9 text-right whitespace-nowrap'>{val}</span>
                        <span className='text-amber-600 w-10 text-right  whitespace-nowrap'>{levelLabel}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 其他屬性 (base-defence ~ defence-addition) */}
          <div className='border-t border-border/50 pt-5 space-y-3'>
            <h3 className='text-base font-bold text-foreground'>{translateTerm('Web.OtherStat')}</h3>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1'>
              {OTHER_STAT_KEYS.map((key) => {
                const val = data[key] ?? 0;
                const isDefault = key === 'ultimate-damage-rate' ? val === 1.5 : val === 0;

                return (
                  <div key={key} className='flex items-center justify-between gap-2 py-1.5 border-b border-border/40 text-sm'>
                    <span className='text-muted-foreground'>{translateTerm(`PlayerStat.${key}`)}</span>
                    <span className={`font-mono tabular-nums font-semibold shrink-0 ${isDefault ? 'text-muted-foreground/60' : 'text-foreground'}`}>{val}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 技能列表 (talents) */}
          <div className='border-t border-border/50 pt-5 space-y-3'>
            <h3 className='text-base font-bold text-foreground'>{translateTerm('System.Title.Talent')}</h3>
            {Array.isArray(data.talents) && data.talents.length > 0 ? (
              <div className='flex flex-wrap gap-2'>
                {data.talents.map((talent: { id: string; level: number }, idx: number) => (
                  <div
                    key={`${talent.id}_${idx}`}
                    className='inline-flex items-center gap-2 px-3 py-1.5 bg-muted/40 border border-border/50 rounded-md text-sm hover:border-primary/40 transition-colors'
                  >
                    <ParsedText text={`[*Label.Talent,${talent.id}*]`} />
                    <span className='text-sm font-mono font-semibold px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground'>Lv.{talent.level}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className='text-sm text-muted-foreground'>{translateTerm('System.NA')}</div>
            )}
          </div>
        </div>
      </div>

      {/* 3. 行動區塊 (actionRate) */}
      {data.actionRate && (
        <div className='flex flex-col gap-4'>
          <h2 className='pb-2 text-lg font-bold border-b border-border/50'>{translateTerm('Web.ActionRate')}</h2>
          <div className='p-5 border rounded-xl shadow-sm bg-card space-y-3'>
            {ACTION_RATE_KEYS.map((key) => {
              const rate = Number(data.actionRate[key]) || 0;
              const sharePct = actionTotal > 0 ? (rate / actionTotal) * 100 : 0;

              return (
                <div key={key} className='flex items-center gap-3'>
                  <span className='text-sm font-medium text-foreground w-16 shrink-0'>{translateTerm(`CombatAction.${key}`)}</span>
                  <div className='flex-1 h-2.5 rounded-sm bg-muted overflow-hidden border border-border/40'>
                    <div className='h-full bg-primary/80 transition-all duration-300' style={{ width: `${sharePct}%` }} />
                  </div>
                  <div className='flex items-center gap-2 font-mono tabular-nums text-sm shrink-0'>
                    <span className='w-10 text-right font-semibold text-foreground'>{rate}</span>
                    <span className='w-20 text-right text-muted-foreground'>({sharePct.toFixed(1)}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. 關聯區塊 */}
      {data.rel && Object.values(data.rel).some((obj) => Object.keys(Object(obj)).length > 0) && (
        <div className='flex flex-col gap-4 mt-2'>
          <h2 className='pb-2 text-lg font-bold border-b border-border/50'>{translateTerm('Web.Relations')}</h2>
          <div className='flex flex-col gap-3'>
            {Object.entries(data.rel).map(([phase, types]) => (
              <DataRelation key={phase} phase={phase} types={types} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// 六維雷達圖元件 (依附圖六邊形外框 + 內圈雷達圖排版)
function HexRadarChart({ data }: { data: any }) {
  const { translateTerm } = useAppTranslation();

  const cx = 180;
  const cy = 175;
  const outerRadius = 166;
  const innerRadius = 92;
  const labelRadius = 129;

  const values = RADAR_STAT_KEYS.map((key) => Number(data[key]) || 0);
  const maxScale = Math.max(100, ...values);

  const getPoint = (index: number, radius: number) => {
    const angle = ((-90 + index * 60) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
  };

  const toPolygonPoints = (radii: number[]) =>
    radii
      .map((r, i) => {
        const pt = getPoint(i, r);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const outerHexPoints = toPolygonPoints(RADAR_STAT_KEYS.map(() => outerRadius));
  const innerHexPoints = toPolygonPoints(RADAR_STAT_KEYS.map(() => innerRadius));
  const gridLevels = [0.25, 0.5, 0.75];
  const dataPoints = toPolygonPoints(values.map((v) => (Math.max(0, v) / maxScale) * innerRadius));

  return (
    <div className='w-full max-w-90 mx-auto select-none'>
      <svg viewBox='0 0 360 350' className='w-full h-auto overflow-visible' role='img' aria-label={translateTerm('System.Title.Property')}>
        {/* 外層六邊形底框 */}
        <polygon points={outerHexPoints} className='fill-muted/70 stroke-border' strokeWidth='1.5' />

        {/* 內層雷達圖深色底 */}
        <polygon points={innerHexPoints} className='fill-background/85 stroke-border' strokeWidth='1' />

        {/* 內圈同心六邊形格線 */}
        {gridLevels.map((lvl) => (
          <polygon key={lvl} points={toPolygonPoints(RADAR_STAT_KEYS.map(() => innerRadius * lvl))} className='fill-none stroke-border/60' strokeWidth='0.75' strokeDasharray='2 2' />
        ))}

        {/* 六方向軸線 */}
        {RADAR_STAT_KEYS.map((key, i) => {
          const pt = getPoint(i, innerRadius);
          return <line key={key} x1={cx} y1={cy} x2={pt.x.toFixed(1)} y2={pt.y.toFixed(1)} className='stroke-border/60' strokeWidth='0.75' />;
        })}

        {/* 數值多邊形 */}
        <polygon points={dataPoints} className='fill-primary/25 stroke-primary' strokeWidth='2' strokeLinejoin='round' />

        {/* 數值頂點 */}
        {values.map((v, i) => {
          const pt = getPoint(i, (Math.max(0, v) / maxScale) * innerRadius);
          return <circle key={RADAR_STAT_KEYS[i]} cx={pt.x.toFixed(1)} cy={pt.y.toFixed(1)} r='3' className='fill-primary' />;
        })}

        {/* 外框六角標籤與數值 */}
        {RADAR_STAT_KEYS.map((key, i) => {
          const pt = getPoint(i, labelRadius);
          const label = translateTerm(`PlayerStat.${key}`);
          const desc = translateTerm(`PlayerStatDesc.${key}`, undefined, 0);
          return (
            <g key={key}>
              {desc && <title>{desc}</title>}
              <text x={pt.x.toFixed(1)} y={(pt.y - 8).toFixed(1)} textAnchor='middle' dominantBaseline='central' className='fill-muted-foreground text-sm font-medium'>
                {label}
              </text>
              <text x={pt.x.toFixed(1)} y={(pt.y + 10).toFixed(1)} textAnchor='middle' dominantBaseline='central' className='fill-foreground text-sm font-bold font-mono'>
                {values[i]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
