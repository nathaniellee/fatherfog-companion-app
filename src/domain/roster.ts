/**
 * Saved characters and the in-progress creation draft (docs/SPEC.md §7):
 * record shapes, parsing of untrusted stored JSON, and roster ordering.
 *
 * Pure TypeScript only; reading and writing `localStorage` lives in `src/storage/`.
 */
import { type AttributeDraft, EMPTY_SAVES_DRAFT, EMPTY_STATS_DRAFT, SAVE_KEYS, STAT_KEYS } from './creation'
import { CLASS_IDS } from './data/classes'
import { isEquipmentId } from './data/equipment'
import { BROOCHES, CLOAK_COLORS, TRINKETS } from './data/flavor'
import { COIN_STORIES } from './data/coinStories'
import { LEGACY_ARTIFACTS } from './data/legacyArtifacts'
import { RUCKSACKS } from './data/rucksacks'
import { SKILL_IDS } from './data/skills'
import { CHARACTER_SCHEMA_VERSION, type Character, type SaveKey, type StatKey } from './types'

/**
 * Wizard steps in order; the Summary follows at index `CREATION_STEPS.length`.
 * Flavor resolves before Skills so Coin Story / Legacy Artifact grants and bonus
 * Skill Points are in place before any purchase. Personal Details come last (§0).
 */
export const CREATION_STEPS = [
  'Stats',
  'Saves',
  'Class',
  'Traits',
  'Health & Hope',
  'Equipment',
  'Flavor',
  'Skills',
  'Details',
] as const

/** First step that needs a rolled character, and first that also needs a class. */
const FIRST_CHARACTER_STEP = CREATION_STEPS.indexOf('Class')
const FIRST_CLASS_STEP = CREATION_STEPS.indexOf('Traits')

/** Everything needed to resume the creation wizard where the player left off. */
export interface CreationDraft {
  activeStep: number
  stats: AttributeDraft<StatKey>
  saves: AttributeDraft<SaveKey>
  /** `null` until the Stats and Saves steps are confirmed. */
  character: Character | null
}

export const EMPTY_CREATION_DRAFT: CreationDraft = {
  activeStep: 0,
  stats: EMPTY_STATS_DRAFT,
  saves: EMPTY_SAVES_DRAFT,
  character: null,
}

/** A finished character plus the metadata it is stored with. */
export interface SavedCharacter {
  id: string
  /** ISO 8601 timestamps. */
  createdAt: string
  updatedAt: string
  character: Character
}

export function createSavedCharacter(character: Character, id: string, now: Date): SavedCharacter {
  const timestamp = now.toISOString()
  return { id, createdAt: timestamp, updatedAt: timestamp, character }
}

/** Most recently updated first. Returns a new array. */
export function sortByLastUpdated(saved: readonly SavedCharacter[]): SavedCharacter[] {
  return [...saved].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
}

/**
 * The saved character with `activeId`, else (no ID stored, or a stale one) the
 * most recently updated. `null` only when there are no saved characters.
 */
export function resolveActiveCharacter(
  saved: readonly SavedCharacter[],
  activeId: string | null,
): SavedCharacter | null {
  return saved.find(({ id }) => id === activeId) ?? sortByLastUpdated(saved)[0] ?? null
}

// ---------------------------------------------------------------------------
// Validating stored data
// ---------------------------------------------------------------------------

type Guard = (value: unknown) => boolean

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isString = (value: unknown): value is string => typeof value === 'string'
const isNumber: Guard = (value) => Number.isFinite(value)
const isBoolean: Guard = (value) => typeof value === 'boolean'
const isTimestamp: Guard = (value) => isString(value) && !Number.isNaN(Date.parse(value))

const oneOf = (options: readonly unknown[]): Guard => (value) => options.includes(value)
const nullable = (guard: Guard): Guard => (value) => value === null || guard(value)
const optional = (guard: Guard): Guard => (value) => value === undefined || guard(value)
const arrayOf = (guard: Guard): Guard => (value) => Array.isArray(value) && value.every(guard)
const tableIndex = (table: readonly unknown[]): Guard => (value) =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < table.length
const shape = (guards: Record<string, Guard>): Guard => (value) =>
  isRecord(value) && Object.entries(guards).every(([key, guard]) => guard(value[key]))
const eachKey = (keys: readonly string[], guard: Guard): Guard =>
  shape(Object.fromEntries(keys.map((key) => [key, guard])))

const isPool = shape({ current: isNumber, max: isNumber })

/** Typed by `keyof Character` so a new field cannot be added without validating it. */
const CHARACTER_GUARDS: Record<keyof Character, Guard> = {
  schemaVersion: oneOf([CHARACTER_SCHEMA_VERSION]),
  id: isString,
  name: isString,
  pronouns: isString,
  classId: nullable(oneOf(CLASS_IDS)),
  baseStats: eachKey(STAT_KEYS, isNumber),
  baseSaves: eachKey(SAVE_KEYS, isNumber),
  stats: eachKey(STAT_KEYS, isNumber),
  saves: eachKey(SAVE_KEYS, isNumber),
  health: isPool,
  hope: isPool,
  defense: isNumber,
  isDead: isBoolean,
  skills: arrayOf(shape({ skillId: oneOf(SKILL_IDS), customLabel: optional(isString), source: isString })),
  skillPoints: isNumber,
  rucksackId: nullable(oneOf(Object.keys(RUCKSACKS))),
  inventory: arrayOf(
    shape({
      instanceId: isString,
      catalogItemId: (value) => isString(value) && isEquipmentId(value),
      name: isString,
      customName: optional(isString),
      notes: optional(isString),
      quantity: isNumber,
      source: isString,
      equipped: isBoolean,
    }),
  ),
  rations: isNumber,
  rucksackRations: isNumber,
  waterskin: shape({ owned: isBoolean, filled: isBoolean }),
  coin: isNumber,
  cloakColor: nullable(oneOf(CLOAK_COLORS.map((entry) => entry.title))),
  broochIndex: nullable(tableIndex(BROOCHES)),
  trinketIndex: nullable(tableIndex(TRINKETS)),
  coinStoryIndex: nullable(tableIndex(COIN_STORIES)),
  legacyArtifact: nullable(
    shape({ index: tableIndex(LEGACY_ARTIFACTS), isSecret: isBoolean, revealed: isBoolean }),
  ),
  conditions: arrayOf(shape({ source: isString, index: isNumber, title: isString })),
  notes: isString,
}

const isCharacter = shape(CHARACTER_GUARDS)

const savedCharacterGuard = shape({
  id: isString,
  createdAt: isTimestamp,
  updatedAt: isTimestamp,
  character: isCharacter,
})

export const isSavedCharacter = (value: unknown): value is SavedCharacter => savedCharacterGuard(value)

const isCreationDraft = shape({
  activeStep: (value) =>
    Number.isInteger(value) && (value as number) >= 0 && (value as number) <= CREATION_STEPS.length,
  stats: eachKey(STAT_KEYS, nullable(isNumber)),
  saves: eachKey(SAVE_KEYS, nullable(isNumber)),
  character: nullable(isCharacter),
})

function parseJson(raw: string | null): unknown {
  if (raw === null) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/** The stored array as-is (entries unchecked), or `[]` when missing or malformed. */
export function parseRosterEntries(raw: string | null): unknown[] {
  const value = parseJson(raw)
  return Array.isArray(value) ? value : []
}

/** The readable saved characters; malformed entries are skipped. */
export function parseSavedCharacters(raw: string | null): SavedCharacter[] {
  return parseRosterEntries(raw).filter(isSavedCharacter)
}

/** The stored draft, or `null` when missing, malformed, or not resumable at its step. */
export function parseCreationDraft(raw: string | null): CreationDraft | null {
  const value = parseJson(raw)
  if (!isCreationDraft(value)) return null
  const draft = value as CreationDraft
  if (draft.activeStep >= FIRST_CHARACTER_STEP && !draft.character) return null
  if (draft.activeStep >= FIRST_CLASS_STEP && !draft.character?.classId) return null
  return draft
}
