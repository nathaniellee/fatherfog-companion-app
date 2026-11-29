import { describe, expect, it } from 'vitest'
import type { SkillId, SkillRank } from '../types'
import { CLASSES } from './classes'
import { SKILLS, SKILL_BONUS_BY_RANK, SKILL_IDS, getSkill } from './skills'

const RANK_ORDER: Record<SkillRank, number> = { common: 0, expert: 1, master: 2 }

/** Prerequisite graph transcribed from docs/SPEC.md §5 (non-common skills only). */
const EXPECTED_PREREQUISITES: Partial<Record<SkillId, readonly SkillId[]>> = {
  'Trade Specialty': ['Tinkering'],
  Smithing: ['Tinkering'],
  'Art Specialty': ['Art'],
  Mysticism: ['Knowledge'],
  'Athletic Specialty': ['Athletics'],
  'Fog Vision': ['Foglore'],
  Piloting: ['Boating'],
  'Trick Riding': ['Riding'],
  'Animal Specialty': ['Animals'],
  Anatomy: ['Basic Care'],
  Botany: ['Basic Care', 'Foraging'],
  Explosives: ['Alchemy'],
  'Unarmed Combat': ['Fighting'],
  Navigation: [],
  'Weapon Specialty': ['Fighting', 'Archery', 'Firearms', 'Throwing'],
  'Sleight of Hand': [],
  Sneaking: ['Hiding'],
  'Performance Specialty': ['Performance'],
  Disguise: ['Performance'],
  Language: ['Literacy'],
  Understanding: ['Perception'],
  Tracking: ['Perception'],
  'Forge Specialty': ['Smithing'],
  'Fog Whispers': ['Fog Vision'],
  'Lock Picking': [],
  'Command Specialty': ['Piloting', 'Trick Riding'],
  'Animal Familiar': ['Animal Specialty'],
  Surgery: ['Anatomy'],
  Medicine: ['Botany'],
  Cartography: ['Navigation'],
  'Weapon Mastery': ['Weapon Specialty'],
  Cooking: [],
  Pickpocketing: ['Sleight of Hand', 'Sneaking'],
  Persuasion: ['Disguise', 'Language'],
  'Language Specialty': ['Language'],
  Hypervigilance: ['Understanding', 'Tracking'],
}

const all = SKILL_IDS.map(getSkill)
const idsOfRank = (rank: SkillRank) => all.filter((s) => s.rank === rank).map((s) => s.id)

describe('SKILLS dataset', () => {
  it('contains exactly 56 unique skills, keyed by id', () => {
    expect(SKILL_IDS).toHaveLength(56)
    expect(new Set(SKILL_IDS).size).toBe(56)
    expect(Object.keys(SKILLS).sort()).toEqual([...SKILL_IDS].sort())
    for (const id of SKILL_IDS) {
      expect(SKILLS[id].id).toBe(id)
      expect(SKILLS[id].name).toBe(id)
    }
  })

  it('splits into 20 Common, 22 Expert, and 14 Master skills', () => {
    expect(idsOfRank('common')).toEqual([
      'Tinkering', 'Art', 'Knowledge', 'Athletics', 'Foglore', 'Boating', 'Riding', 'Animals',
      'Basic Care', 'Foraging', 'Alchemy', 'Fighting', 'Archery', 'Firearms', 'Throwing', 'Hiding',
      'Performance', 'Fishing', 'Literacy', 'Perception',
    ])
    expect(idsOfRank('expert')).toHaveLength(22)
    expect(idsOfRank('master')).toHaveLength(14)
  })

  it('gives each rank its bonus: Common +10, Expert +15, Master +20', () => {
    expect(SKILL_BONUS_BY_RANK).toEqual({ common: 10, expert: 15, master: 20 })
    for (const s of all) expect(s.bonus).toBe(SKILL_BONUS_BY_RANK[s.rank])
  })

  it('has no prerequisites on Common skills', () => {
    for (const id of idsOfRank('common')) expect(SKILLS[id].prerequisites).toEqual([])
  })

  it('matches the SPEC prerequisite graph for every Expert and Master skill', () => {
    const nonCommon = all.filter((s) => s.rank !== 'common')
    expect(nonCommon.map((s) => s.id).sort()).toEqual(Object.keys(EXPECTED_PREREQUISITES).sort())
    for (const s of nonCommon) expect(s.prerequisites).toEqual(EXPECTED_PREREQUISITES[s.id])
  })

  it('only references existing, lower-rank, distinct prerequisite skills', () => {
    for (const s of all) {
      expect(new Set(s.prerequisites).size).toBe(s.prerequisites.length)
      for (const pre of s.prerequisites) {
        expect(SKILLS[pre], `${s.id} → ${pre}`).toBeDefined()
        expect(RANK_ORDER[SKILLS[pre].rank]).toBeLessThan(RANK_ORDER[s.rank])
      }
    }
  })

  it('marks exactly the Specialty / Mastery / Familiar skills as customizable', () => {
    expect(all.filter((s) => s.isCustomizable).map((s) => s.id).sort()).toEqual(
      [
        'Trade Specialty', 'Art Specialty', 'Athletic Specialty', 'Animal Specialty',
        'Weapon Specialty', 'Performance Specialty', 'Forge Specialty', 'Command Specialty',
        'Animal Familiar', 'Weapon Mastery', 'Language Specialty',
      ].sort(),
    )
  })

  it('gives every skill a non-empty, trimmed, sentence-ending description', () => {
    for (const s of all) {
      expect(s.description.trim(), s.id).toBe(s.description)
      expect(s.description.length, s.id).toBeGreaterThan(0)
      expect(s.description, s.id).toMatch(/\.$/)
    }
    expect(SKILLS.Literacy.description).toBe('Ability to read the "common" language.')
  })

  it('excludes Unnatural Ability', () => {
    expect(SKILL_IDS).not.toContain('Unnatural Ability')
  })

  it('covers every skill a class grants or offers', () => {
    for (const cls of Object.values(CLASSES)) {
      for (const id of [...cls.fixedSkills, ...cls.skillChoices.flatMap((c) => c.options)]) {
        expect(SKILLS[id], `${cls.name}: ${id}`).toBeDefined()
      }
    }
  })
})
