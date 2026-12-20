import type { OwnedSkill, SaveKey, StatKey } from '../domain/types'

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

/** `+10` / `-10` with a true minus sign for display. */
export function formatSigned(value: number): string {
  return value < 0 ? `−${Math.abs(value)}` : `+${value}`
}

/** Display name for an owned skill, including any player-entered label. */
export function ownedSkillLabel(skill: OwnedSkill): string {
  return skill.customLabel ? `${skill.skillId} (${skill.customLabel})` : skill.skillId
}
