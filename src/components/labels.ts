import { type FlavorField, getFlavorEntry } from '../domain/flavorFields'
import type { Character, OwnedSkill, SaveKey, SkillRank, StatKey } from '../domain/types'

export const STAT_LABELS: Readonly<Record<StatKey, string>> = {
  strength: 'Strength',
  intellect: 'Intellect',
  will: 'Will',
}

export const SAVE_LABELS: Readonly<Record<SaveKey, string>> = {
  body: 'Body',
  mind: 'Mind',
  spirit: 'Spirit',
}

export const SKILL_RANK_LABELS: Readonly<Record<SkillRank, string>> = {
  common: 'Common Skill',
  expert: 'Expert Skill',
  master: 'Master Skill',
}

/** `+10` / `-10` with a true minus sign for display. */
export function formatSigned(value: number): string {
  return value < 0 ? `−${Math.abs(value)}` : `+${value}`
}

/** `1 Coin`, `-1 Coin`, `0 Coins`, `5 Coins`. */
export function quantityLabel(quantity: number, singular: string, plural: string): string {
  return `${quantity} ${Math.abs(quantity) === 1 ? singular : plural}`
}

/**
 * Display name for an owned skill. A player-entered label replaces all but the last word:
 * "Handaxe" on `Weapon Specialty` → "Handaxe Specialty" (docs/SPEC.md §5).
 */
export function ownedSkillLabel({ skillId, customLabel }: OwnedSkill): string {
  return customLabel ? `${customLabel} ${skillId.split(' ').at(-1)}` : skillId
}

const FLAVOR_LABELS: readonly (readonly [field: FlavorField, label: string])[] = [
  ['cloak', 'Cloak'],
  ['brooch', 'Brooch'],
  ['trinket', 'Trinket'],
]

export interface FlavorEntry {
  field: FlavorField
  label: string
  /** `null` until chosen or rolled. */
  value: string | null
}

/** A character's flavor equipment, in display order. */
export function flavorEntries(character: Character): FlavorEntry[] {
  return FLAVOR_LABELS.map(([field, label]) => ({
    field,
    label,
    value: getFlavorEntry(character, field)?.title ?? null,
  }))
}
