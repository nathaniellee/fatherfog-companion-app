import { describe, expect, it } from 'vitest'
import { applyClass, createCharacter, rollBrooch, rollCloakColor, rollCoinStory, rollLegacyArtifact, rollTrinket } from './creation'
import { CLASS_IDS, getClass } from './data/classes'
import { selectRucksack } from './equipment'
import {
  CREATION_STEPS,
  type CreationDraft,
  EMPTY_CREATION_DRAFT,
  createSavedCharacter,
  parseCreationDraft,
  parseSavedCharacters,
  resolveActiveCharacter,
  sortByLastUpdated,
} from './roster'
import { constantRng, seededRng } from './testing/rng'
import type { Character } from './types'

const worker = (): Character => applyClass(createCharacter({ id: 'c1', name: 'Wren' }, constantRng(0.45)), 'worker')
const saved = (id: string, updatedAt = '2026-01-01T00:00:00.000Z') => ({
  ...createSavedCharacter(worker(), id, new Date(updatedAt)),
})

describe('createSavedCharacter', () => {
  it('starts with updatedAt equal to createdAt', () => {
    const record = createSavedCharacter(worker(), 'r1', new Date('2026-03-04T05:06:07.000Z'))
    expect(record).toEqual({
      id: 'r1',
      createdAt: '2026-03-04T05:06:07.000Z',
      updatedAt: '2026-03-04T05:06:07.000Z',
      character: worker(),
    })
  })
})

describe('sortByLastUpdated', () => {
  it('orders by updatedAt descending without mutating the input', () => {
    const input = [
      saved('old', '2026-01-01T00:00:00.000Z'),
      saved('new', '2026-03-01T00:00:00.000Z'),
      saved('mid', '2026-02-01T00:00:00.000Z'),
    ]
    expect(sortByLastUpdated(input).map((s) => s.id)).toEqual(['new', 'mid', 'old'])
    expect(input.map((s) => s.id)).toEqual(['old', 'new', 'mid'])
  })
})

describe('resolveActiveCharacter', () => {
  const roster = [saved('old', '2026-01-01T00:00:00.000Z'), saved('new', '2026-03-01T00:00:00.000Z')]

  it.each([
    ['the matching character', 'old', 'old'],
    ['the most recently updated when no id is stored', null, 'new'],
    ['the most recently updated when the id is stale', 'gone', 'new'],
  ])('returns %s', (_, activeId, expected) => {
    expect(resolveActiveCharacter(roster, activeId)?.id).toBe(expected)
  })

  it('returns null for an empty roster, even with a stored id', () => {
    expect(resolveActiveCharacter([], 'old')).toBeNull()
  })
})

describe('parseSavedCharacters', () => {
  it.each([null, '', '{not json', 'null', '{}', '"text"', '[]'])('returns an empty list for %j', (raw) => {
    expect(parseSavedCharacters(raw)).toEqual([])
  })

  it('round-trips fully equipped characters of every class and rucksack', () => {
    const rng = seededRng(11)
    const records = CLASS_IDS.flatMap((classId) =>
      getClass(classId).eligibleRucksacks.map((rucksackId) => {
        let c = selectRucksack(applyClass(createCharacter({ id: 'x' }, rng), classId), rucksackId, rng)
        for (const roll of [rollCloakColor, rollBrooch, rollTrinket, rollCoinStory, rollLegacyArtifact]) c = roll(c, rng)
        return createSavedCharacter(c, `${classId}-${rucksackId}`, new Date(0))
      }),
    )
    expect(parseSavedCharacters(JSON.stringify(records))).toEqual(records)
  })

  it('skips malformed entries and keeps the good ones', () => {
    const good = saved('good')
    const bad = [
      null,
      {},
      { ...good, updatedAt: 'yesterday-ish' },
      { ...good, character: {} },
      { ...good, character: { ...good.character, classId: 'wizard' } },
      { ...good, character: { ...good.character, broochIndex: 100 } },
    ]
    expect(parseSavedCharacters(JSON.stringify([...bad, good]))).toEqual([good])
  })
})

describe('parseCreationDraft', () => {
  const parse = (draft: unknown) => parseCreationDraft(JSON.stringify(draft))

  it.each([null, '', '{not json', 'null', '[]', '{}'])('returns no draft for %j', (raw) => {
    expect(parseCreationDraft(raw)).toBeNull()
  })

  it('round-trips a draft', () => {
    const draft: CreationDraft = { ...EMPTY_CREATION_DRAFT, activeStep: CREATION_STEPS.length, character: worker() }
    expect(parse(draft)).toEqual(draft)
  })

  it('rejects steps that are out of range or missing the data they render', () => {
    expect(parse({ ...EMPTY_CREATION_DRAFT, activeStep: CREATION_STEPS.length + 1 })).toBeNull()
    expect(parse({ ...EMPTY_CREATION_DRAFT, activeStep: 2 })).toBeNull()
    expect(parse({ ...EMPTY_CREATION_DRAFT, activeStep: 3, character: { ...worker(), classId: null } })).toBeNull()
  })
})
