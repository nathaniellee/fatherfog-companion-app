import { describe, expect, it } from 'vitest'
import { applyClass, applyCoinStory, createCharacterFromBase, selectClassSkillChoice } from './creation'
import { classSkillPackage } from './data/skills'
import {
  SKILL_COST,
  availableSkillPoints,
  canPurchaseSkill,
  classSkillChoicesComplete,
  classSkillIds,
  classSkillSelections,
  purchaseBlocker,
  purchaseSkill,
  purchasedSkills,
  removeOrphanedPurchases,
  removePurchasedSkill,
  togglePurchasedSkill,
} from './skillTree'
import type { Character, ClassId, OwnedSkill, SkillId, SkillSource } from './types'

const BASE = { strength: 30, intellect: 30, will: 30 }
const SAVES = { body: 25, mind: 25, spirit: 25 }

function charOf(classId: ClassId): Character {
  return applyClass(createCharacterFromBase({ id: 't' }, BASE, SAVES), classId)
}

const purchasedIds = (c: Character): SkillId[] => purchasedSkills(c).map((s) => s.skillId)

function buy(c: Character, ...ids: SkillId[]): Character {
  return ids.reduce(purchaseSkill, c)
}

describe('availableSkillPoints', () => {
  it('is starting SP minus 5 per purchased skill', () => {
    const worker = charOf('worker')
    expect(availableSkillPoints(worker)).toBe(10)
    expect(availableSkillPoints(buy(worker, 'Art'))).toBe(10 - SKILL_COST)
    expect(availableSkillPoints(buy(worker, 'Art', 'Fishing'))).toBe(0)
  })

  it('ignores free class skills', () => {
    const c = selectClassSkillChoice(charOf('worker'), 0, 'Alchemy')
    expect(availableSkillPoints(c)).toBe(10)
  })
})

describe('purchaseSkill', () => {
  it('requires a class', () => {
    const classless = createCharacterFromBase({ id: 't' }, BASE, SAVES)
    expect(purchaseBlocker(classless, 'Art')).toBe('noClass')
  })

  it('blocks unmet prerequisites and allows any one of an OR group', () => {
    const hunter = charOf('hunter')
    expect(purchaseBlocker(hunter, 'Weapon Specialty')).toBe('prerequisites')
    expect(() => purchaseSkill(hunter, 'Weapon Specialty')).toThrow(/prerequisites/)
    const withThrowing = buy({ ...hunter, skillPoints: 10 }, 'Throwing')
    expect(canPurchaseSkill(withThrowing, 'Weapon Specialty')).toBe(true)
    const worker = buy(charOf('worker'), 'Foraging')
    expect(canPurchaseSkill(worker, 'Botany')).toBe(true)
  })

  it('counts class skills as prerequisites', () => {
    expect(canPurchaseSkill(charOf('worker'), 'Smithing')).toBe(true) // Tinkering is fixed
    expect(canPurchaseSkill(charOf('stranger'), 'Fog Whispers')).toBe(true) // Fog Vision is fixed
  })

  it('blocks when fewer than 5 SP remain', () => {
    const c = buy(charOf('stranger'), 'Art')
    expect(availableSkillPoints(c)).toBe(0)
    expect(purchaseBlocker(c, 'Fishing')).toBe('skillPoints')
  })

  it('blocks skills already owned from any source', () => {
    expect(purchaseBlocker(charOf('worker'), 'Tinkering')).toBe('owned')
    expect(purchaseBlocker(buy(charOf('worker'), 'Art'), 'Art')).toBe('owned')
  })
})

describe('removing purchases', () => {
  it('refunds the removed skill', () => {
    const c = buy(charOf('worker'), 'Art')
    const refunded = removePurchasedSkill(c, 'Art')
    expect(purchasedIds(refunded)).toEqual([])
    expect(availableSkillPoints(refunded)).toBe(10)
  })

  it('cascades through Expert and Master skills that lose their prerequisite', () => {
    const c = { ...buy(charOf('worker'), 'Basic Care', 'Anatomy'), skillPoints: 20 }
    const deep = buy(c, 'Surgery', 'Fishing')
    expect(purchasedIds(togglePurchasedSkill(deep, 'Basic Care'))).toEqual(['Fishing'])
    expect(availableSkillPoints(togglePurchasedSkill(deep, 'Basic Care'))).toBe(15)
  })

  it('keeps dependents that still satisfy another OR prerequisite', () => {
    const c = { ...charOf('worker'), skillPoints: 20 }
    const both = buy(c, 'Basic Care', 'Foraging', 'Botany')
    expect(purchasedIds(removePurchasedSkill(both, 'Basic Care'))).toEqual(['Foraging', 'Botany'])
  })

  it('never removes class skills, even if a purchase is toggled off', () => {
    const c = buy(charOf('worker'), 'Smithing')
    expect(classSkillIds(removePurchasedSkill(c, 'Smithing'))).toEqual(['Tinkering'])
    expect(removePurchasedSkill(c, 'Tinkering')).toBe(c)
  })

  it('toggle buys an unpurchased skill', () => {
    expect(purchasedIds(togglePurchasedSkill(charOf('worker'), 'Art'))).toEqual(['Art'])
  })
})

describe('removeOrphanedPurchases', () => {
  const owned = (skillId: SkillId, source: SkillSource = 'purchase'): OwnedSkill => ({ skillId, source })

  /** A worker whose skill list is set directly, bypassing purchase checks. */
  function withSkills(...skills: OwnedSkill[]): Character {
    return { ...charOf('worker'), skillPoints: 30, skills }
  }

  const ids = (c: Character): SkillId[] => c.skills.map((s) => s.skillId)

  it('returns the same character when nothing is orphaned', () => {
    const c = withSkills(owned('Tinkering', 'class'), owned('Basic Care'), owned('Anatomy'))
    expect(removeOrphanedPurchases(c)).toBe(c)
  })

  it('returns the same character when there are no skills at all', () => {
    const c = withSkills()
    expect(removeOrphanedPurchases(c)).toBe(c)
  })

  it('removes a single purchase whose prerequisite is missing', () => {
    const c = withSkills(owned('Art'), owned('Anatomy'))
    expect(ids(removeOrphanedPurchases(c))).toEqual(['Art'])
  })

  it('cascades through a chain of dependents', () => {
    const c = withSkills(owned('Fishing'), owned('Anatomy'), owned('Surgery'))
    expect(ids(removeOrphanedPurchases(c))).toEqual(['Fishing'])
  })

  it('cascades regardless of the order skills are listed in', () => {
    const c = withSkills(owned('Surgery'), owned('Fishing'), owned('Anatomy'))
    expect(ids(removeOrphanedPurchases(c))).toEqual(['Fishing'])
  })

  it('keeps purchases that satisfy any one OR prerequisite', () => {
    const c = withSkills(owned('Foraging'), owned('Botany'), owned('Medicine'))
    expect(removeOrphanedPurchases(c)).toBe(c)
  })

  it('keeps purchases whose prerequisite comes from a non-purchase source', () => {
    const c = withSkills(owned('Basic Care', 'coinStory'), owned('Anatomy'), owned('Surgery'))
    expect(removeOrphanedPurchases(c)).toBe(c)
  })

  it('never removes non-purchase skills, even with unmet prerequisites', () => {
    const c = withSkills(owned('Anatomy', 'classChoice'), owned('Surgery', 'legacyArtifact'), owned('Botany'))
    expect(removeOrphanedPurchases(c).skills).toEqual([
      owned('Anatomy', 'classChoice'),
      owned('Surgery', 'legacyArtifact'),
    ])
  })

  it('preserves the order of remaining skills and other character fields', () => {
    const c = withSkills(owned('Art'), owned('Anatomy'), owned('Tinkering', 'class'), owned('Fishing'))
    const result = removeOrphanedPurchases(c)
    expect(ids(result)).toEqual(['Art', 'Tinkering', 'Fishing'])
    expect({ ...result, skills: c.skills }).toEqual(c)
  })

  it('refunds Skill Points for every removed purchase', () => {
    const c = withSkills(owned('Art'), owned('Anatomy'), owned('Surgery'))
    expect(availableSkillPoints(c)).toBe(15)
    expect(availableSkillPoints(removeOrphanedPurchases(c))).toBe(25)
  })

  it('does not mutate the input character', () => {
    const c = withSkills(owned('Anatomy'), owned('Surgery'))
    const snapshot = structuredClone(c)
    removeOrphanedPurchases(c)
    expect(c).toEqual(snapshot)
  })
})

describe('binary class skill choices', () => {
  it('has 0, 1, or 2 choice groups per class', () => {
    expect(classSkillPackage('stranger').skillChoices).toHaveLength(0)
    expect(classSkillPackage('worker').skillChoices).toEqual([['Alchemy', 'Boating']])
    expect(classSkillPackage('philosopher').skillChoices).toHaveLength(2)
    expect(classSkillPackage('hunter').skillChoices).toHaveLength(2)
    expect(classSkillPackage('worker').fixedSkills).toEqual(['Tinkering'])
    expect(classSkillPackage('philosopher').startingSkillPoints).toBe(7)
  })

  it('tracks selections and completeness', () => {
    let hunter = charOf('hunter')
    expect(classSkillSelections(hunter)).toEqual([null, null])
    expect(classSkillChoicesComplete(hunter)).toBe(false)
    hunter = selectClassSkillChoice(hunter, 1, 'Animals')
    expect(classSkillSelections(hunter)).toEqual([null, 'Animals'])
    hunter = selectClassSkillChoice(hunter, 0, 'Firearms')
    expect(classSkillChoicesComplete(hunter)).toBe(true)
    expect(classSkillIds(hunter)).toEqual(['Animals', 'Firearms'])
  })

  it('is complete immediately for the Stranger', () => {
    expect(classSkillChoicesComplete(charOf('stranger'))).toBe(true)
  })

  it('refunds a purchase when the class choice now grants it free', () => {
    const c = buy(charOf('worker'), 'Boating')
    expect(availableSkillPoints(c)).toBe(5)
    const chosen = selectClassSkillChoice(c, 0, 'Boating')
    expect(purchasedIds(chosen)).toEqual([])
    expect(availableSkillPoints(chosen)).toBe(10)
    expect(classSkillIds(chosen)).toEqual(['Tinkering', 'Boating'])
  })

  it('cascade-removes purchases orphaned by switching a choice', () => {
    let c = selectClassSkillChoice(charOf('worker'), 0, 'Alchemy')
    c = buy(c, 'Explosives', 'Smithing')
    const switched = selectClassSkillChoice(c, 0, 'Boating')
    expect(purchasedIds(switched)).toEqual(['Smithing'])
    expect(availableSkillPoints(switched)).toBe(5)
  })

  it('cascades across ranks when a choice switch orphans a chain', () => {
    let c = selectClassSkillChoice(charOf('philosopher'), 0, 'Basic Care')
    // Coin Story 1 (+5) lifts the Philosopher's 7 SP to 12, enough for both.
    c = buy(applyCoinStory(c, 1), 'Anatomy', 'Surgery')
    const switched = selectClassSkillChoice(c, 0, 'Alchemy')
    expect(purchasedIds(switched)).toEqual([])
    expect(availableSkillPoints(switched)).toBe(12)
  })
})
