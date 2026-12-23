// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyClass, createCharacter } from '../domain/creation'
import { EMPTY_CREATION_DRAFT } from '../domain/roster'
import { constantRng } from '../domain/testing/rng'
import {
  ACTIVE_CHARACTER_ID_KEY,
  CHARACTERS_KEY,
  DRAFT_KEY,
  clearDraft,
  findCharacter,
  loadActiveCharacter,
  loadCharacters,
  loadDraft,
  saveActiveCharacterId,
  saveDraft,
  saveNewCharacter,
  updateCharacter,
} from './characterStorage'

const worker = (name: string) => applyClass(createCharacter({ id: 'c1', name }, constantRng(0.45)), 'worker')

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('saved characters', () => {
  it('appends records with unique ids and matching timestamps', () => {
    const first = saveNewCharacter(worker('Wren'))
    const second = saveNewCharacter(worker('Ash'))

    expect(loadCharacters()).toEqual([first, second])
    expect(first?.id).not.toBe(second?.id)
    expect(first?.updatedAt).toBe(first?.createdAt)
    expect(findCharacter(second!.id)?.character.name).toBe('Ash')
    expect(findCharacter('nope')).toBeNull()
  })

  it('treats malformed JSON as an empty list that can be saved over', () => {
    localStorage.setItem(CHARACTERS_KEY, '{oops')
    expect(loadCharacters()).toEqual([])
    saveNewCharacter(worker('Wren'))
    expect(loadCharacters()).toHaveLength(1)
  })

  it('does not discard unreadable entries when saving', () => {
    localStorage.setItem(CHARACTERS_KEY, '[{"future":"record"}]')
    saveNewCharacter(worker('Wren'))
    expect(JSON.parse(localStorage.getItem(CHARACTERS_KEY)!)[0]).toEqual({ future: 'record' })
    expect(loadCharacters()).toHaveLength(1)
  })

  it('reports a failed write instead of throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    expect(saveNewCharacter(worker('Wren'))).toBeNull()
  })
})

describe('updateCharacter', () => {
  const stored = () => JSON.parse(localStorage.getItem(CHARACTERS_KEY)!)

  /** Two characters around an unreadable entry, saved at `CREATED`; the clock then moves to `EDITED`. */
  const CREATED = '2026-01-01T00:00:00.000Z'
  const EDITED = '2026-02-01T00:00:00.000Z'
  const seed = () => {
    vi.useFakeTimers({ now: new Date(CREATED) })
    const wren = saveNewCharacter(worker('Wren'))!
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify([wren, { future: 'record' }]))
    const ash = saveNewCharacter(worker('Ash'))!
    vi.setSystemTime(new Date(EDITED))
    return { wren, ash }
  }

  it('updates the matching record and its updatedAt, preserving every other entry', () => {
    const { wren, ash } = seed()
    const updated = updateCharacter(ash.id, (c) => ({ ...c, coin: 7 }))

    expect(updated).toEqual({ ...ash, updatedAt: EDITED, character: { ...ash.character, coin: 7 } })
    expect(stored()).toEqual([wren, { future: 'record' }, updated])
  })

  it('accepts a replacement character', () => {
    const { wren } = seed()
    updateCharacter(wren.id, worker('Robin'))
    expect(findCharacter(wren.id)).toEqual({ ...wren, updatedAt: EDITED, character: worker('Robin') })
  })

  it('changes nothing for an unknown id', () => {
    seed()
    const before = stored()
    expect(updateCharacter('nope', worker('Robin'))).toBeNull()
    expect(stored()).toEqual(before)
  })

  it('reports a failed write, keeping the stored record', () => {
    const { wren } = seed()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    expect(updateCharacter(wren.id, worker('Robin'))).toBeNull()
    expect(findCharacter(wren.id)).toEqual(wren)
  })
})

describe('active character', () => {
  it('stores the id as a plain string and resolves it', () => {
    expect(loadActiveCharacter()).toBeNull()
    const first = saveNewCharacter(worker('Wren'))!
    const second = saveNewCharacter(worker('Ash'))!
    for (const saved of [first, second]) {
      saveActiveCharacterId(saved.id)
      expect(localStorage.getItem(ACTIVE_CHARACTER_ID_KEY)).toBe(saved.id)
      expect(loadActiveCharacter()).toEqual(saved)
    }
  })

  it('ignores a failed write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    expect(() => saveActiveCharacterId('x')).not.toThrow()
  })
})

describe('draft', () => {
  it('saves, loads and clears without touching saved characters', () => {
    saveNewCharacter(worker('Wren'))
    const draft = { ...EMPTY_CREATION_DRAFT, activeStep: 1 }
    saveDraft(draft)
    expect(loadDraft()).toEqual(draft)

    clearDraft()
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull()
    expect(loadCharacters()).toHaveLength(1)
  })

  it('treats malformed JSON as no draft', () => {
    localStorage.setItem(DRAFT_KEY, '{oops')
    expect(loadDraft()).toBeNull()
  })
})
