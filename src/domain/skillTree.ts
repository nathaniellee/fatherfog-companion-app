/**
 * Skill purchasing and prerequisite enforcement during character creation.
 * Pure functions only — every function returns a new Character.
 *
 * `character.skillPoints` is the Skill Point budget (class start plus any
 * later grants). Spending is derived, never stored: each owned skill with
 * source `purchase` costs {@link SKILL_COST}.
 */
import { getClass } from './data/classes'
import { getSkill } from './data/skills'
import type { Character, ClassDefinition, OwnedSkill, SkillId } from './types'

/** Flat cost of every purchased skill, regardless of rank (docs/SPEC.md §5). */
export const SKILL_COST = 5

function isPurchase(skill: OwnedSkill): boolean {
  return skill.source === 'purchase'
}

/** Skills bought with Skill Points. */
export function purchasedSkills(character: Character): OwnedSkill[] {
  return character.skills.filter(isPurchase)
}

/** `skillPoints - purchased × 5`. */
export function availableSkillPoints(character: Character): number {
  return character.skillPoints - purchasedSkills(character).length * SKILL_COST
}

/** True when the character owns `skillId` from any source. */
export function ownsSkillId(character: Character, skillId: SkillId): boolean {
  return character.skills.some((s) => s.skillId === skillId)
}

/** True when `skillId` has no prerequisite or the character owns ANY of them. */
export function prerequisitesMet(character: Character, skillId: SkillId): boolean {
  const { prerequisites } = getSkill(skillId)
  return prerequisites.length === 0 || prerequisites.some((pre) => ownsSkillId(character, pre))
}

export type PurchaseBlocker = 'noClass' | 'owned' | 'prerequisites' | 'skillPoints'

/** Why `skillId` cannot be bought right now, or `null` if it can. */
export function purchaseBlocker(character: Character, skillId: SkillId): PurchaseBlocker | null {
  if (!character.classId) return 'noClass'
  if (ownsSkillId(character, skillId)) return 'owned'
  if (!prerequisitesMet(character, skillId)) return 'prerequisites'
  if (availableSkillPoints(character) < SKILL_COST) return 'skillPoints'
  return null
}

export function canPurchaseSkill(character: Character, skillId: SkillId): boolean {
  return purchaseBlocker(character, skillId) === null
}

/**
 * Recursively removes purchased skills whose prerequisites are no longer met
 * (e.g. Surgery after Anatomy is dropped), refunding their Skill Points.
 * Skills from other sources are never removed.
 */
export function removeOrphanedPurchases(character: Character): Character {
  const orphan = character.skills.find((s) => isPurchase(s) && !prerequisitesMet(character, s.skillId))
  if (!orphan) return character
  return removeOrphanedPurchases({ ...character, skills: character.skills.filter((s) => s !== orphan) })
}

/**
 * Refunds the most recent purchases (cascading to their dependents) until the
 * Skill Point budget covers what is spent, e.g. after a re-rolled Coin Story
 * takes back bonus points. No-op when nothing is overspent.
 */
export function trimOverspentPurchases(character: Character): Character {
  if (availableSkillPoints(character) >= 0) return character
  const latest = purchasedSkills(character).at(-1)
  if (!latest) return character
  return trimOverspentPurchases(
    removeOrphanedPurchases({ ...character, skills: character.skills.filter((s) => s !== latest) }),
  )
}

/** Buys `skillId` for {@link SKILL_COST}. Throws if {@link purchaseBlocker} objects. */
export function purchaseSkill(character: Character, skillId: SkillId): Character {
  const blocker = purchaseBlocker(character, skillId)
  if (blocker) throw new Error(`Cannot purchase ${skillId}: ${blocker}`)
  return { ...character, skills: [...character.skills, { skillId, source: 'purchase' }] }
}

/** Refunds a purchased skill, cascading to purchases that depended on it. No-op if not purchased. */
export function removePurchasedSkill(character: Character, skillId: SkillId): Character {
  const skills = character.skills.filter((s) => !(isPurchase(s) && s.skillId === skillId))
  if (skills.length === character.skills.length) return character
  return removeOrphanedPurchases({ ...character, skills })
}

/** Checkbox semantics: refund if purchased, otherwise buy. */
export function togglePurchasedSkill(character: Character, skillId: SkillId): Character {
  return character.skills.some((s) => isPurchase(s) && s.skillId === skillId)
    ? removePurchasedSkill(character, skillId)
    : purchaseSkill(character, skillId)
}

// ---------------------------------------------------------------------------
// Class starting skills
// ---------------------------------------------------------------------------

function selectedClass(character: Character): ClassDefinition | null {
  return character.classId ? getClass(character.classId) : null
}

/** The option chosen for each of the class's binary choice groups (`null` = unchosen). */
export function classSkillSelections(character: Character): (SkillId | null)[] {
  const cls = selectedClass(character)
  if (!cls) return []
  return cls.skillChoices.map(
    (slot) =>
      character.skills.find((s) => s.source === 'classChoice' && slot.options.includes(s.skillId))
        ?.skillId ?? null,
  )
}

/** True once every binary choice group of the class has a selection. */
export function classSkillChoicesComplete(character: Character): boolean {
  return character.classId !== null && classSkillSelections(character).every((s) => s !== null)
}

/**
 * How the character holds a skill: free from the class (fixed or chosen),
 * bought with SP, granted by another source (Coin Story, Legacy Artifact), or not at all.
 */
export type SkillOwnership = 'class' | 'purchased' | 'granted' | null

export function skillOwnership(character: Character, skillId: SkillId): SkillOwnership {
  const owned = character.skills.filter((s) => s.skillId === skillId)
  if (owned.some((s) => s.source === 'class' || s.source === 'classChoice')) return 'class'
  if (owned.some(isPurchase)) return 'purchased'
  return owned.length > 0 ? 'granted' : null
}

/** Free class skills (fixed and chosen) currently owned, in sheet order. */
export function classSkillIds(character: Character): SkillId[] {
  return character.skills
    .filter((s) => s.source === 'class' || s.source === 'classChoice')
    .map((s) => s.skillId)
}

/** Skills granted for free by a Coin Story or Legacy Artifact, in sheet order. */
export function grantedSkillIds(character: Character): SkillId[] {
  return character.skills
    .filter((s) => s.source === 'coinStory' || s.source === 'legacyArtifact')
    .map((s) => s.skillId)
}
