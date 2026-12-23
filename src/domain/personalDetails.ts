/**
 * Personal Details (docs/SPEC.md §0 step 7): character name and pronouns.
 *
 * Pure TypeScript only: no React, MUI, or DOM imports (see CLAUDE.md).
 */
import { rollIndex } from './dice'
import type { Character, Rng } from './types'

/** The pronoun options the Randomize button picks from. Players may type anything else. */
export const PRONOUN_PRESETS = ['HE / HIM', 'SHE / HER', 'THEY / THEM', 'HE / THEY', 'SHE / THEY'] as const

export type PronounPreset = (typeof PRONOUN_PRESETS)[number]

/** Picks one of {@link PRONOUN_PRESETS} uniformly at random. */
export function randomPronouns(rng: Rng = Math.random): PronounPreset {
  return PRONOUN_PRESETS[rollIndex(PRONOUN_PRESETS.length, rng)]
}

/** Trimmed text for a required field, or `null` if it is blank. */
export function parseRequiredText(raw: string): string | null {
  return raw.trim() || null
}

/** Returns the same `character` when the name is unchanged. */
export function setName(character: Character, name: string): Character {
  return name === character.name ? character : { ...character, name }
}

/** Returns the same `character` when the pronouns are unchanged. */
export function setPronouns(character: Character, pronouns: string): Character {
  return pronouns === character.pronouns ? character : { ...character, pronouns }
}

/** Replaces the character's pronouns with a random preset. */
export function rollPronouns(character: Character, rng: Rng = Math.random): Character {
  return setPronouns(character, randomPronouns(rng))
}

/** True once the character has a non-blank name and non-blank pronouns. */
export function personalDetailsComplete(character: Character): boolean {
  return character.name.trim() !== '' && character.pronouns.trim() !== ''
}

/** Trims surrounding whitespace from name and pronouns when the step is confirmed. */
export function finalizePersonalDetails(character: Character): Character {
  return { ...character, name: character.name.trim(), pronouns: character.pronouns.trim() }
}
