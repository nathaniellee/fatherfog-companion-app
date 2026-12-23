/**
 * d100 roll resolution (docs/SPEC.md §6). Every d100 is read as `00–99`.
 */
import { lookupDeathTable } from './data/deathTable'
import { getSkill } from './data/skills'
import { rollIndex } from './dice'
import type {
  Character,
  DeathRollResult,
  OwnedSkill,
  RollModifier,
  RollOutcome,
  RollRequest,
  RollResult,
  Rng,
} from './types'

/** Standard Hope lost on a failed roll. */
export const STANDARD_HOPE_LOSS = 1

/** Rolls one d100 as `0–99`. */
export function rollD100(rng: Rng = Math.random): number {
  return rollIndex(100, rng)
}

/** Rolls one d100, or two for advantage/disadvantage. */
export function rollD100Dice(modifier: RollModifier, rng: Rng = Math.random): number[] {
  return modifier === 'none' ? [rollD100(rng)] : [rollD100(rng), rollD100(rng)]
}

/** The die that counts: advantage takes the lowest, disadvantage the highest. */
export function selectDie(dice: readonly number[], modifier: RollModifier): number {
  if (dice.length === 0) throw new RangeError('At least one die is required')
  if (modifier === 'advantage') return Math.min(...dice)
  if (modifier === 'disadvantage') return Math.max(...dice)
  return dice[0]
}

/** Tens and ones digits match (`00`, `11`, … `99`). */
export function isCritical(roll: number): boolean {
  return Math.floor(roll / 10) === roll % 10
}

/** `00` always succeeds and `99` always fails; otherwise success is `roll < targetNumber`. */
export function isSuccess(roll: number, targetNumber: number): boolean {
  if (roll === 0) return true
  if (roll === 99) return false
  return roll < targetNumber
}

export function resolveOutcome(roll: number, targetNumber: number): RollOutcome {
  const critical = isCritical(roll)
  if (isSuccess(roll, targetNumber)) return critical ? 'criticalSuccess' : 'success'
  return critical ? 'criticalFailure' : 'failure'
}

export function isSuccessOutcome(outcome: RollOutcome): boolean {
  return outcome === 'success' || outcome === 'criticalSuccess'
}

export function skillBonus(skill: OwnedSkill | undefined): number {
  return skill ? getSkill(skill.skillId).bonus : 0
}

/** The Stat, Save or Hope value a request rolls against, before any skill bonus. */
export function rollBaseValue(character: Character, request: RollRequest): number {
  switch (request.kind) {
    case 'stat':
      if (!request.stat) throw new Error('A stat roll needs a stat')
      return character.stats[request.stat]
    case 'save':
      if (!request.save) throw new Error('A save roll needs a save')
      return character.saves[request.save]
    case 'hope':
      return character.hope.current
    case 'death':
      return character.saves.body
  }
}

export function targetNumber(character: Character, request: RollRequest): number {
  return rollBaseValue(character, request) + skillBonus(request.skill)
}

/** Rolls and resolves a request. Never changes the character. */
export function performRoll(character: Character, request: RollRequest, rng: Rng = Math.random): RollResult {
  const dice = rollD100Dice(request.modifier, rng)
  const roll = selectDie(dice, request.modifier)
  const target = targetNumber(character, request)
  return { request, dice, roll, targetNumber: target, outcome: resolveOutcome(roll, target) }
}

/**
 * Rolls a Death Save: a Body Save where failure means death, and success recovers
 * Health at a price from the Death Table. Never changes the character.
 */
export function rollDeath(
  character: Character,
  options: Pick<RollRequest, 'skill' | 'modifier'>,
  rng: Rng = Math.random,
): DeathRollResult {
  const result = performRoll(character, { ...options, kind: 'death' }, rng)
  if (!isSuccessOutcome(result.outcome)) return { ...result, dead: true }
  return {
    ...result,
    dead: false,
    healedTo: Math.min(result.roll, character.health.max),
    deathTableEntry: lookupDeathTable(result.roll),
  }
}

/** Optional "Bit of Hope" rule: a failure loses Hope equal to the roll's ones digit. */
export function bitOfHopeLoss(roll: number): number {
  return roll % 10
}

/** Two-digit display (`4` → `04`). */
export function formatD100(roll: number): string {
  return String(roll).padStart(2, '0')
}
