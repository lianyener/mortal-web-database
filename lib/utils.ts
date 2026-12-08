import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// 去掉 CombatCharacter ID 末端兩個底線後綴 (nameid_xxx_x -> nameid)
export function getCombatCharacterNameId(id: string): string {
  const parts = id.split('_')
  return parts.length > 2 ? parts.slice(0, -2).join('_') : id
}

// 取得 0~100 數值對應的分級翻譯鍵 (0~19 -> 01, 20~39 -> 02, ..., 80~100 -> 05)
export function getStatLevelKey(key: string, value: number): string {
  const level = Math.min(5, Math.max(1, Math.floor(value / 20) + 1))
  return `StatLevel.${key}0${level}`
}

// 解析 Flag ID 與指定場景索引 (FlagId.X -> { flagId, scenarioIndex, normalizedId }，X 為 0 或無效時 scenarioIndex 為 null)
export function parseFlagTarget(rawId: string): { flagId: string; scenarioIndex: number | null; normalizedId: string } {
  const [flagId, rawScenario] = rawId.split('.')
  if (rawScenario && /^[1-9]\d*$/.test(rawScenario)) {
    const scenarioIndex = Number(rawScenario)
    return { flagId, scenarioIndex, normalizedId: `${flagId}.${scenarioIndex}` }
  }
  return { flagId, scenarioIndex: null, normalizedId: flagId }
}
