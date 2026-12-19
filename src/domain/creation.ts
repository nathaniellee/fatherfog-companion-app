/**
 * Character creation: attribute rolls, class application, derived pools.
 * Pure functions only — every function returns a new Character.
 */
import { getClass } from './data/classes'
import { CLOAK_COLORS, getCoinStory, getLegacyArtifact } from './data/flavor'
import { diceRange, rollDice, rollIndex } from './dice'
import { clearRucksack, getTotalDefense } from './equipment'
import { SKILL_COST, removeOrphanedPurchases, trimOverspentPurchases } from './skillTree'
import {
  CHARACTER_SCHEMA_VERSION,
  type Character,
  type CloakColor,
  type ClassId,
  type DiceExpression,
  type OwnedSkill,
  type Pool,
  type Rng,
  type SaveKey,
  type SaveModifiers,
  type Saves,
  type SkillId,
  type SkillSource,
  type StatKey,
  type StatModifiers,
  type Stats,
} from './types'

export const STAT_DICE: DiceExpression = { count: 6, sides: 10 }
export const SAVE_DICE: DiceExpression = { count: 5, sides: 10 }
export const STARTING_MAX_HOPE = 100
/** Class modifiers can never push a stat or save below this floor. */
export const MIN_ATTRIBUTE_VALUE = 1

export const STAT_KEYS: readonly StatKey[] = ['strength', 'intellect', 'will']
export const SAVE_KEYS: readonly SaveKey[] = ['body', 'mind', 'spirit']

/** Skill sources re-derived from `coinStoryIndex` / `legacyArtifact` on every reconcile. */
const FLAVOR_SOURCES: ReadonlySet<SkillSource> = new Set(['coinStory', 'legacyArtifact'])

// ---------------------------------------------------------------------------
// Rolling
// ---------------------------------------------------------------------------

export function rollBaseStats(rng: Rng = Math.random): Stats {
  return {
    strength: rollDice(STAT_DICE, rng),
    intellect: rollDice(STAT_DICE, rng),
    will: rollDice(STAT_DICE, rng),
  }
}

export function rollBaseSaves(rng: Rng = Math.random): Saves {
  return {
    body: rollDice(SAVE_DICE, rng),
    mind: rollDice(SAVE_DICE, rng),
    spirit: rollDice(SAVE_DICE, rng),
  }
}

// ---------------------------------------------------------------------------
// Manual entry (players transcribing physical dice)
// ---------------------------------------------------------------------------

/** Attribute values being filled in during creation; `null` = not yet rolled/entered. */
export type AttributeDraft<K extends string> = Record<K, number | null>

export const EMPTY_STATS_DRAFT: AttributeDraft<StatKey> = { strength: null, intellect: null, will: null }
export const EMPTY_SAVES_DRAFT: AttributeDraft<SaveKey> = { body: null, mind: null, spirit: null }

/**
 * Parses a manually entered dice total. Returns `null` unless the text is a
 * whole number reachable by `dice` (e.g. 6–60 for 6d10).
 */
export function parseAttributeEntry(raw: string, dice: DiceExpression): number | null {
  const text = raw.trim()
  if (!/^\d+$/.test(text)) return null
  const value = Number(text)
  const { min, max } = diceRange(dice)
  return value >= min && value <= max ? value : null
}

/** Returns the completed record once every key has a value, else `null`. */
export function completeDraft<K extends string>(
  draft: AttributeDraft<K>,
  keys: readonly K[],
): Record<K, number> | null {
  const result = {} as Record<K, number>
  for (const key of keys) {
    const value = draft[key]
    if (value === null) return null
    result[key] = value
  }
  return result
}

// ---------------------------------------------------------------------------
// Derivations
// ---------------------------------------------------------------------------

function applyModifiers<K extends string>(
  base: Record<K, number>,
  modifiers: Partial<Record<K, number>>,
  keys: readonly K[],
): Record<K, number> {
  const result = {} as Record<K, number>
  for (const key of keys) {
    result[key] = Math.max(MIN_ATTRIBUTE_VALUE, base[key] + (modifiers[key] ?? 0))
  }
  return result
}

export function applyStatModifiers(base: Stats, modifiers: StatModifiers): Stats {
  return applyModifiers(base, modifiers, STAT_KEYS)
}

export function applySaveModifiers(base: Saves, modifiers: SaveModifiers): Saves {
  return applyModifiers(base, modifiers, SAVE_KEYS)
}

/** `maxHealth` = final Strength; `currentHealth` starts full. */
export function deriveStartingHealth(stats: Stats): Pool {
  return { max: stats.strength, current: stats.strength }
}

export function deriveStartingHope(): Pool {
  return { max: STARTING_MAX_HOPE, current: STARTING_MAX_HOPE }
}

/** Recomputes final stats, saves, and Health from base rolls and the current class. */
function recomputeAttributes(character: Character): Character {
  const cls = character.classId ? getClass(character.classId) : null
  const stats = applyStatModifiers(character.baseStats, cls?.statModifiers ?? {})
  const saves = applySaveModifiers(character.baseSaves, cls?.saveModifiers ?? {})
  return { ...character, stats, saves, health: deriveStartingHealth(stats) }
}

// ---------------------------------------------------------------------------
// Character lifecycle
// ---------------------------------------------------------------------------

export interface NewCharacterOptions {
  id: string
  name?: string
}

/** Creates a classless character with freshly rolled base stats and saves. */
export function createCharacter(
  options: NewCharacterOptions,
  rng: Rng = Math.random,
): Character {
  const baseStats = rollBaseStats(rng)
  const baseSaves = rollBaseSaves(rng)
  return createCharacterFromBase(options, baseStats, baseSaves)
}

/** Creates a classless character from base values already rolled or entered by hand. */
export function createCharacterFromBase(
  { id, name = '' }: NewCharacterOptions,
  baseStats: Stats,
  baseSaves: Saves,
): Character {
  return recomputeAttributes({
    schemaVersion: CHARACTER_SCHEMA_VERSION,
    id,
    name,
    pronouns: '',
    classId: null,
    baseStats,
    baseSaves,
    stats: baseStats,
    saves: baseSaves,
    health: deriveStartingHealth(baseStats),
    hope: deriveStartingHope(),
    defense: 0,
    isDead: false,
    skills: [],
    skillPoints: 0,
    rucksackId: null,
    inventory: [],
    rations: 0,
    rucksackRations: 0,
    waterskin: { owned: false, filled: false },
    coin: 0,
    cloakColor: null,
    broochIndex: null,
    trinketIndex: null,
    coinStoryIndex: null,
    legacyArtifact: null,
    conditions: [],
    notes: '',
  })
}

/**
 * Replaces the base rolls (e.g. after the player revisits the Stats/Saves steps)
 * and recomputes final values, keeping the selected class and its choices.
 */
export function setBaseAttributes(character: Character, baseStats: Stats, baseSaves: Saves): Character {
  return recomputeAttributes({ ...character, baseStats, baseSaves })
}

function ownsSkill(skills: readonly OwnedSkill[], skillId: SkillId): boolean {
  return skills.some((s) => s.skillId === skillId && s.customLabel === undefined)
}

/**
 * Selects a class.
 *
 * - Switching to a different class resets all class-tied state: fixed and chosen
 *   class skills, purchased skills (refunding spent Skill Points), and the
 *   rucksack with its items and rations. The rucksack is cleared even when it
 *   is eligible for the new class (e.g. `Exploration`), so rolled quantities
 *   never carry over silently.
 * - Re-selecting the current class only recomputes attributes, so a stray
 *   re-tap does not wipe the player's skill choices.
 *
 * Flavor effects are then reconciled against the new class (see
 * {@link reconcileFlavorEffects}): a Coin Story skill the new class grants
 * natively becomes a +5 Skill Point credit, and vice versa.
 *
 * Both paths are idempotent: applying the same class twice equals applying it once.
 */
export function applyClass(character: Character, classId: ClassId): Character {
  if (character.classId === classId) {
    return recomputeAttributes(character)
  }

  const cls = getClass(classId)
  const fixed: OwnedSkill[] = cls.fixedSkills.map((skillId) => ({ skillId, source: 'class' }))

  return reconcileFlavorEffects(
    recomputeAttributes({
      ...clearRucksack(character),
      classId,
      skills: fixed,
      skillPoints: cls.startingSkillPoints,
    }),
  )
}

/**
 * Fills (or replaces) one of the current class's "choose 1" starting-skill slots.
 *
 * - If the chosen skill was purchased, the purchase is dropped (refunding 5 SP)
 *   since the class now grants it for free.
 * - Switching away from a previous choice cascade-removes any purchased skills
 *   that relied on it as their only prerequisite, refunding them too.
 *
 * - Choosing a skill a Coin Story granted turns that grant into a +5 Skill
 *   Point credit; switching away restores the grant (see {@link reconcileFlavorEffects}).
 *
 * Throws on an invalid slot/option or if the skill is already owned from
 * another class slot.
 */
export function selectClassSkillChoice(
  character: Character,
  choiceIndex: number,
  skillId: SkillId,
): Character {
  if (!character.classId) {
    throw new Error('Select a class before choosing class skills')
  }
  const slot = getClass(character.classId).skillChoices[choiceIndex]
  if (!slot) {
    throw new RangeError(`Class ${character.classId} has no skill choice at index ${choiceIndex}`)
  }
  if (!slot.options.includes(skillId)) {
    throw new Error(`${skillId} is not an option for choice ${choiceIndex}`)
  }

  const withoutSlot = character.skills.filter(
    (s) =>
      !(s.source === 'classChoice' && slot.options.includes(s.skillId)) &&
      !(s.source === 'purchase' && s.skillId === skillId && s.customLabel === undefined),
  )
  if (ownsSkill(withoutSlot.filter((s) => !FLAVOR_SOURCES.has(s.source)), skillId)) {
    throw new Error(`${skillId} is already owned`)
  }

  return reconcileFlavorEffects({
    ...character,
    skills: [...withoutSlot, { skillId, source: 'classChoice' }],
  })
}

// ---------------------------------------------------------------------------
// §4 Flavor, Coin & Legacy Artifacts
// ---------------------------------------------------------------------------

/** Mechanical totals derived from the current Coin Story and Legacy Artifact. */
export interface FlavorEffects {
  /** Coin Story `1` (+5) or a Duplicate Skill Credit (+5). */
  skillPointBonus: number
  /** Coin Story skill the class already grants natively, credited as +5 SP instead. */
  duplicateCreditSkill: SkillId | null
  maxHopeDelta: number
  defenseBonus: number
  /** Coin column of the Coin Story (`0` before one is rolled). */
  startingCoin: number
}

interface ResolvedFlavor {
  effects: FlavorEffects
  /** Skills to grant with a flavor source (never ones the class grants natively). */
  grants: OwnedSkill[]
}

function ownsNatively(character: Character, skillId: SkillId): boolean {
  return character.skills.some(
    (s) =>
      s.skillId === skillId &&
      s.customLabel === undefined &&
      (s.source === 'class' || s.source === 'classChoice'),
  )
}

function resolveFlavor(character: Character): ResolvedFlavor {
  const effects: FlavorEffects = {
    skillPointBonus: 0,
    duplicateCreditSkill: null,
    maxHopeDelta: 0,
    defenseBonus: 0,
    startingCoin: 0,
  }
  const grants: OwnedSkill[] = []

  if (character.coinStoryIndex !== null) {
    const story = getCoinStory(character.coinStoryIndex)
    effects.startingCoin = story.coin
    const { effect } = story
    if (effect.kind === 'skillPoints') effects.skillPointBonus += effect.amount
    if (effect.kind === 'maxHope') effects.maxHopeDelta += effect.delta
    if (effect.kind === 'grantSkill') {
      if (ownsNatively(character, effect.skillId)) {
        effects.skillPointBonus += SKILL_COST
        effects.duplicateCreditSkill = effect.skillId
      } else {
        grants.push({ skillId: effect.skillId, source: 'coinStory' })
      }
    }
  }

  if (character.legacyArtifact) {
    const { effect } = getLegacyArtifact(character.legacyArtifact.index)
    if (effect.kind === 'defense') effects.defenseBonus += effect.amount
    if (effect.kind === 'maxHope') effects.maxHopeDelta += effect.delta
    if (effect.kind === 'grantSkill' && !ownsNatively(character, effect.skillId)) {
      grants.push({ skillId: effect.skillId, source: 'legacyArtifact' })
    }
  }

  return { effects, grants }
}

export function flavorEffects(character: Character): FlavorEffects {
  return resolveFlavor(character).effects
}

/**
 * Re-derives everything the Coin Story and Legacy Artifact grant, from scratch:
 *
 * 1. Reverts all `'coinStory'` / `'legacyArtifact'` skills, bonus Skill Points,
 *    the `maxHope` override, and the starting coin.
 * 2. Applies the current results: flavor skills (replacing a matching purchase,
 *    or a +5 SP Duplicate Skill Credit when the class grants the skill natively),
 *    `skillPoints = class start + bonus`, Hope (full) and starting coin.
 * 3. Refunds purchases that lost their prerequisite or no longer fit the budget.
 *
 * Idempotent: reconciling twice equals reconciling once.
 */
export function reconcileFlavorEffects(character: Character): Character {
  const { effects, grants } = resolveFlavor(character)
  const grantIds = new Set(grants.map((g) => g.skillId))
  const kept = character.skills.filter(
    (s) =>
      !FLAVOR_SOURCES.has(s.source) &&
      !(s.source === 'purchase' && s.customLabel === undefined && grantIds.has(s.skillId)),
  )
  const classPoints = character.classId ? getClass(character.classId).startingSkillPoints : 0
  const maxHope = STARTING_MAX_HOPE + effects.maxHopeDelta

  return trimOverspentPurchases(
    removeOrphanedPurchases({
      ...character,
      skills: [...kept, ...grants],
      skillPoints: classPoints + effects.skillPointBonus,
      hope: { max: maxHope, current: maxHope },
      coin: effects.startingCoin,
    }),
  )
}

/** Picks a cloak color by hand (allowed for cloaks only). */
export function selectCloakColor(character: Character, cloakColor: CloakColor): Character {
  return { ...character, cloakColor }
}

/** Rolls d10 (`0–9`) on the Cloak Colors table. */
export function rollCloakColor(character: Character, rng: Rng = Math.random): Character {
  return selectCloakColor(character, CLOAK_COLORS[rollIndex(CLOAK_COLORS.length, rng)].title)
}

/**
 * Rolls d100 (`0–99`) on the Brooches table. Roll-only and roll-once: there is
 * no manual pick, and once rolled the character keeps it (later calls are no-ops).
 */
export function rollBrooch(character: Character, rng: Rng = Math.random): Character {
  if (character.broochIndex !== null) return character
  return { ...character, broochIndex: rollIndex(100, rng) }
}

/** Rolls d100 (`0–99`) on the Trinkets table. Roll-only and roll-once, like {@link rollBrooch}. */
export function rollTrinket(character: Character, rng: Rng = Math.random): Character {
  if (character.trinketIndex !== null) return character
  return { ...character, trinketIndex: rollIndex(100, rng) }
}

/**
 * Applies a Coin Story result, reverting the previous one first.
 * Not used by the creation wizard (which only rolls, once); kept for tests and
 * a future edit tool.
 */
export function applyCoinStory(character: Character, index: number): Character {
  getCoinStory(index)
  return reconcileFlavorEffects({ ...character, coinStoryIndex: index })
}

/**
 * Rolls d100 (`0–99`) on the Coin Stories table and applies it. A Common skill
 * the class already grants is kept as a +5 Skill Point credit (no re-roll).
 * Roll-once: a character that already has a Coin Story is returned unchanged.
 */
export function rollCoinStory(character: Character, rng: Rng = Math.random): Character {
  if (character.coinStoryIndex !== null) return character
  return applyCoinStory(character, rollIndex(100, rng))
}

/**
 * Applies a Legacy Artifact result (masked and secret), reverting any previous one.
 * Not used by the creation wizard (which only rolls, once); kept for tests and
 * a future edit tool.
 */
export function applyLegacyArtifact(character: Character, index: number): Character {
  getLegacyArtifact(index)
  return reconcileFlavorEffects({
    ...character,
    legacyArtifact: { index, isSecret: true, revealed: false },
  })
}

/**
 * Opt-in: rolls d100 (`0–99`) on the Legacy Artifacts table.
 * Roll-once: a character that already has an artifact is returned unchanged.
 */
export function rollLegacyArtifact(character: Character, rng: Rng = Math.random): Character {
  if (character.legacyArtifact !== null) return character
  return applyLegacyArtifact(character, rollIndex(100, rng))
}

/** Removes the Legacy Artifact and everything it granted. Not offered in the creation wizard. */
export function removeLegacyArtifact(character: Character): Character {
  return reconcileFlavorEffects({ ...character, legacyArtifact: null })
}

/** Toggles the "Tap to Reveal (Secret)" mask. No-op without an artifact. */
export function setLegacyArtifactRevealed(character: Character, revealed: boolean): Character {
  if (!character.legacyArtifact) return character
  return { ...character, legacyArtifact: { ...character.legacyArtifact, revealed } }
}

/** True once cloak, brooch, trinket and Coin Story are all set (the artifact is optional). */
export function flavorComplete(character: Character): boolean {
  return (
    character.cloakColor !== null &&
    character.broochIndex !== null &&
    character.trinketIndex !== null &&
    character.coinStoryIndex !== null
  )
}

/** Total Defense: equipped gear plus Legacy Artifact (Lion Cape / Aegis Armor). */
export function deriveDefense(character: Character): number {
  return getTotalDefense(character.inventory) + flavorEffects(character).defenseBonus
}
