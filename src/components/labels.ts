import { getBrooch, getTrinket } from '../domain/data/flavor'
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

/**
 * Display name for an owned skill. A player-entered label replaces all but the last word:
 * "Handaxe" on `Weapon Specialty` → "Handaxe Specialty" (docs/SPEC.md §5).
 */
export function ownedSkillLabel({ skillId, customLabel }: OwnedSkill): string {
  return customLabel ? `${customLabel} ${skillId.split(' ').at(-1)}` : skillId
}

export interface FlavorEntry {
  label: string
  /** `null` until chosen or rolled. */
  value: string | null
}

/** A character's flavor equipment, in display order. */
export function flavorEntries({ cloakColor, broochIndex, trinketIndex }: Character): FlavorEntry[] {
  return [
    { label: 'Cloak', value: cloakColor },
    { label: 'Brooch', value: broochIndex === null ? null : getBrooch(broochIndex).title },
    { label: 'Trinket', value: trinketIndex === null ? null : getTrinket(trinketIndex).title },
  ]
}
