import { describe, expect, it } from 'vitest'
import type { CommonSkillId, TableEntry } from '../types'
import {
  BROOCHES,
  CLOAK_COLORS,
  TRINKETS,
  getBrooch,
  getCoinStory,
  getLegacyArtifact,
} from './flavor'
import { COIN_STORIES } from './coinStories'
import { LEGACY_ARTIFACTS } from './legacyArtifacts'

const expectZeroIndexed = (table: readonly TableEntry[], size: number) => {
  expect(table).toHaveLength(size)
  table.forEach((entry, i) => {
    expect(entry.index).toBe(i)
    expect(entry.title.trim()).not.toBe('')
  })
}

describe('flavor tables', () => {
  it('cloak colors run 0 Black … 9 Brown, each with its possible meanings', () => {
    expectZeroIndexed(CLOAK_COLORS, 10)
    expect(CLOAK_COLORS.map((c) => c.title)).toEqual([
      'Black', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Grey', 'White', 'Brown',
    ])
    expect(CLOAK_COLORS.every((c) => c.description.startsWith('The color of'))).toBe(true)
  })

  it.each([
    ['Brooches', BROOCHES],
    ['Trinkets', TRINKETS],
  ] as const)('%s are 100 title-only rows (0–99)', (_, table) => {
    expectZeroIndexed(table, 100)
    expect(table.every((e) => e.description === undefined)).toBe(true)
  })

  it('brooch titles match the rulebook at the ends of the table', () => {
    expect(getBrooch(0).title).toBe('Blank')
    expect(getBrooch(1).title).toBe('Melting Sword & Shield')
  })

  it('coin stories are 100 rows with an integer Coin column and no description', () => {
    expectZeroIndexed(COIN_STORIES, 100)
    for (const story of COIN_STORIES) {
      expect(Number.isInteger(story.coin)).toBe(true)
      expect(story.description).toBeUndefined()
    }
    expect(getCoinStory(0).coin).toBe(100)
    expect(getCoinStory(1).coin).toBe(1)
    expect(getCoinStory(69)).toMatchObject({ coin: 99, effect: { kind: 'maxHope', delta: -5 } })
    expect(getCoinStory(99)).toMatchObject({ coin: -99, effect: { kind: 'none' } })
  })

  it('coin story effects: 1 → +5 SP, 2–10 → Common skills, 69 → -5 Hope, the rest none', () => {
    const skills: CommonSkillId[] = [
      'Hiding', 'Literacy', 'Alchemy', 'Fishing', 'Animals', 'Performance', 'Fighting', 'Art', 'Tinkering',
    ]
    expect(getCoinStory(1).effect).toEqual({ kind: 'skillPoints', amount: 5 })
    skills.forEach((skillId, i) =>
      expect(getCoinStory(i + 2).effect).toEqual({ kind: 'grantSkill', skillId }),
    )
    const withEffects = COIN_STORIES.filter((s) => s.effect.kind !== 'none').map((s) => s.index)
    expect(withEffects).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 69])
  })

  it('legacy artifacts are 100 rows with descriptions and hooks only on 31, 40, 55, 84', () => {
    expectZeroIndexed(LEGACY_ARTIFACTS, 100)
    expect(LEGACY_ARTIFACTS.every((a) => (a.description ?? '').length > 0)).toBe(true)
    expect(getLegacyArtifact(31)).toMatchObject({
      title: "Gran Gran's Grimoire",
      effect: { kind: 'grantSkill', skillId: 'Cooking' },
    })
    expect(getLegacyArtifact(40)).toMatchObject({ title: 'Lion Cape', effect: { kind: 'defense', amount: 5 } })
    expect(getLegacyArtifact(55)).toMatchObject({
      title: 'The Dangling Shortsword of Damocles',
      effect: { kind: 'maxHope', delta: -10 },
    })
    expect(getLegacyArtifact(84)).toMatchObject({ title: 'Aegis Armor', effect: { kind: 'defense', amount: 5 } })
    const hooked = LEGACY_ARTIFACTS.filter((a) => a.effect.kind !== 'none').map((a) => a.index)
    expect(hooked).toEqual([31, 40, 55, 84])
  })

  it('lookups reject out-of-range indices', () => {
    expect(() => getCoinStory(100)).toThrow(RangeError)
    expect(() => getLegacyArtifact(-1)).toThrow(RangeError)
    expect(() => getBrooch(1.5)).toThrow(RangeError)
  })
})
