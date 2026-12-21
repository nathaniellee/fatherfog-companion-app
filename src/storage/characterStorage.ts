/**
 * `localStorage` persistence (docs/SPEC.md §7). Saved characters and the creation
 * draft use separate keys so a bad draft can never affect saved characters.
 *
 * Reads never throw: missing, malformed or blocked storage counts as empty.
 */
import { generateId } from '../domain/id'
import {
  type CreationDraft,
  type SavedCharacter,
  createSavedCharacter,
  parseCreationDraft,
  parseRosterEntries,
  parseSavedCharacters,
  resolveActiveCharacter,
} from '../domain/roster'
import type { Character } from '../domain/types'

export const CHARACTERS_KEY = 'fatherfog_characters_v1'
export const DRAFT_KEY = 'fatherfog_character_draft_v1'
export const ACTIVE_CHARACTER_ID_KEY = 'fatherfog_active_character_id_v1'

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Returns false when storage is full or blocked. */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function loadCharacters(): SavedCharacter[] {
  return parseSavedCharacters(read(CHARACTERS_KEY))
}

export function findCharacter(id: string): SavedCharacter | null {
  return loadCharacters().find((saved) => saved.id === id) ?? null
}

/**
 * Appends a new record, or returns `null` if it could not be stored. Entries
 * that fail validation are written back untouched rather than discarded.
 */
export function saveNewCharacter(character: Character): SavedCharacter | null {
  const saved = createSavedCharacter(character, generateId(), new Date())
  return write(CHARACTERS_KEY, [...parseRosterEntries(read(CHARACTERS_KEY)), saved]) ? saved : null
}

/** The character to roll for, or `null` when none are saved. */
export function loadActiveCharacter(): SavedCharacter | null {
  return resolveActiveCharacter(loadCharacters(), read(ACTIVE_CHARACTER_ID_KEY))
}

/** Stored as a plain string, not JSON. */
export function saveActiveCharacterId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_CHARACTER_ID_KEY, id)
  } catch {
    // Storage is full or blocked; the previous or fallback character stays active.
  }
}

export function loadDraft(): CreationDraft | null {
  return parseCreationDraft(read(DRAFT_KEY))
}

export function saveDraft(draft: CreationDraft): boolean {
  return write(DRAFT_KEY, draft)
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY)
  } catch {
    // Storage is blocked, so there is no draft to clear.
  }
}
