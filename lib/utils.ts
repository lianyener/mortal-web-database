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
