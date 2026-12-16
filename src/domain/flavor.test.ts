import { describe, expect, it } from 'vitest'
import {
  applyClass,
  applyCoinStory,
  applyLegacyArtifact,
  createCharacterFromBase,
  deriveDefense,
  flavorComplete,
  flavorEffects,
  removeLegacyArtifact,
  rollBrooch,
  rollCloakColor,
  rollCoinStory,
  rollLegacyArtifact,
  rollTrinket,
  selectClassSkillChoice,
  selectCloakColor,
  setLegacyArtifactRevealed,
} from './creation'
import { CLASS_IDS } from './data/classes'
import { availableSkillPoints, purchaseBlocker, purchaseSkill, purchasedSkills } from './skillTree'
import { indicesRng } from './testing/rng'
import type { Character, ClassId, Rng, SkillId } from './types'

const BASE = { strength: 30, intellect: 30, will: 30 }
const SAVES = { body: 25, mind: 25, spirit: 25 }

const charOf = (classId: ClassId): Character =>
  applyClass(createCharacterFromBase({ id: 't' }, BASE, SAVES), classId)

const owned = (c: Character, skillId: SkillId) => c.skills.filter((s) => s.skillId === skillId)
const purchasedIds = (c: Character) => purchasedSkills(c).map((s) => s.skillId)

/** Coin Story indices granting Common skills (2–10). */
const STORY = { Hiding: 2, Literacy: 3, Alchemy: 4, Fishing: 5, Tinkering: 10 } as const

/** Counts how many times the RNG is consulted. */
function countingRng(indices: number[]): { rng: Rng; calls: () => number } {
  const inner = indicesRng(indices)
  let calls = 0
  return {
    rng: () => {
      calls += 1
      return inner()
    },
    calls: () => calls,
  }
}

describe('cloak, brooch and trinket', () => {
  it('rolls d10 / d100 onto 0-indexed rows', () => {
    const c = charOf('worker')
    expect(rollCloakColor(c, indicesRng([0], 10)).cloakColor).toBe('Black')
    expect(rollCloakColor(c, indicesRng([9], 10)).cloakColor).toBe('Brown')
    expect(rollBrooch(c, indicesRng([0])).broochIndex).toBe(0)
    expect(rollBrooch(c, indicesRng([99])).broochIndex).toBe(99)
    expect(rollTrinket(c, indicesRng([42])).trinketIndex).toBe(42)
  })

  it('lets the cloak (only) be picked by hand', () => {
    expect(selectCloakColor(charOf('worker'), 'Grey').cloakColor).toBe('Grey')
  })

  it('is complete once cloak, brooch, trinket and Coin Story are set; the artifact is optional', () => {
    let c = charOf('worker')
    expect(flavorComplete(c)).toBe(false)
    c = rollTrinket(rollBrooch(selectCloakColor(c, 'Red'), indicesRng([1])), indicesRng([2]))
    expect(flavorComplete(c)).toBe(false)
    expect(flavorComplete(applyCoinStory(c, 0))).toBe(true)
  })
})

describe('roll-once rule', () => {
  it('keeps the first brooch, trinket, Coin Story and Legacy Artifact', () => {
    let c = charOf('hunter')
    c = rollLegacyArtifact(rollCoinStory(rollTrinket(rollBrooch(c, indicesRng([1])), indicesRng([2])), indicesRng([3])), indicesRng([4]))
    const again = rollLegacyArtifact(
      rollCoinStory(rollTrinket(rollBrooch(c, indicesRng([50])), indicesRng([50])), indicesRng([50])),
      indicesRng([50]),
    )
    expect(again).toBe(c)
    expect(again).toMatchObject({ broochIndex: 1, trinketIndex: 2, coinStoryIndex: 3, legacyArtifact: { index: 4 } })
  })

  it('does not consult the RNG once rolled', () => {
    const { rng, calls } = countingRng([0])
    const c = applyLegacyArtifact(applyCoinStory(charOf('hunter'), 1), 2)
    rollCoinStory(c, rng)
    rollLegacyArtifact(c, rng)
    expect(calls()).toBe(0)
  })
})

describe('rollCoinStory', () => {
  it('sets starting coin from the Coin column', () => {
    const c = charOf('hunter')
    expect(rollCoinStory(c, indicesRng([0])).coin).toBe(100)
    expect(rollCoinStory(c, indicesRng([99])).coin).toBe(-99)
  })

  it('story 1 adds +5 Skill Points; 69 sets max and current Hope to 95', () => {
    const one = applyCoinStory(charOf('hunter'), 1)
    expect(one.skillPoints).toBe(10)
    const sixtyNine = applyCoinStory(charOf('hunter'), 69)
    expect(sixtyNine.hope).toEqual({ max: 95, current: 95 })
    expect(sixtyNine.coin).toBe(99)
  })

  it('grants a Common skill the class does not have, as a coinStory skill', () => {
    const c = applyCoinStory(charOf('hunter'), STORY.Tinkering)
    expect(owned(c, 'Tinkering')).toEqual([{ skillId: 'Tinkering', source: 'coinStory' }])
    expect(c.skillPoints).toBe(5)
    expect(purchaseBlocker(c, 'Tinkering')).toBe('owned')
  })

  it.each([
    ['worker', 'Tinkering', 10],
    ['philosopher', 'Literacy', 7],
  ] as const)(
    'keeps a duplicate roll for %s (%s) and credits +5 Skill Points without re-rolling',
    (classId, skillId, classPoints) => {
      const { rng, calls } = countingRng([STORY[skillId], 0, 0])
      const c = rollCoinStory(charOf(classId), rng)

      expect(calls()).toBe(1)
      expect(c.coinStoryIndex).toBe(STORY[skillId])
      expect(owned(c, skillId)).toEqual([{ skillId, source: 'class' }])
      expect(c.skillPoints).toBe(classPoints + 5)
      expect(flavorEffects(c).duplicateCreditSkill).toBe(skillId)
    },
  )

  it('credits a duplicate of a chosen class skill too', () => {
    const c = applyCoinStory(selectClassSkillChoice(charOf('worker'), 0, 'Alchemy'), STORY.Alchemy)
    expect(owned(c, 'Alchemy')).toEqual([{ skillId: 'Alchemy', source: 'classChoice' }])
    expect(c.skillPoints).toBe(15)
  })

  it('replaces a matching purchase with the free grant, refunding it', () => {
    const bought = purchaseSkill(charOf('worker'), 'Fishing')
    expect(availableSkillPoints(bought)).toBe(5)
    const c = applyCoinStory(bought, STORY.Fishing)
    expect(owned(c, 'Fishing')).toEqual([{ skillId: 'Fishing', source: 'coinStory' }])
    expect(availableSkillPoints(c)).toBe(10)
  })
})

// Re-rolls are not offered in creation, but applyCoinStory (future edit tool)
// and class switches must still clean up idempotently.
describe('Coin Story change cleanup', () => {
  it('reverts every previous effect before applying the next', () => {
    let c = applyCoinStory(charOf('hunter'), 1)
    expect(c.skillPoints).toBe(10)

    c = applyCoinStory(c, 69)
    expect(c).toMatchObject({ skillPoints: 5, hope: { max: 95, current: 95 }, coin: 99 })

    c = applyCoinStory(c, STORY.Alchemy)
    expect(c).toMatchObject({ skillPoints: 5, hope: { max: 100, current: 100 }, coin: 8 })
    expect(owned(c, 'Alchemy')).toEqual([{ skillId: 'Alchemy', source: 'coinStory' }])

    c = applyCoinStory(c, 99)
    expect(owned(c, 'Alchemy')).toEqual([])
    expect(c.coin).toBe(-99)
  })

  it('removes a duplicate credit when re-rolled away', () => {
    const credited = applyCoinStory(charOf('worker'), STORY.Tinkering)
    expect(applyCoinStory(credited, 0).skillPoints).toBe(10)
  })

  it('any story followed by another equals rolling only the second', () => {
    for (const classId of CLASS_IDS) {
      const fresh = charOf(classId)
      for (const second of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 69, 99]) {
        const expected = applyCoinStory(fresh, second)
        for (let first = 0; first < 100; first++) {
          expect(applyCoinStory(applyCoinStory(fresh, first), second)).toEqual(expected)
        }
      }
    }
  })

  it('is idempotent', () => {
    for (let i = 0; i < 100; i++) {
      const once = applyCoinStory(charOf('worker'), i)
      expect(applyCoinStory(once, i)).toEqual(once)
    }
  })

  it('refunds the latest purchases when bonus points are taken back', () => {
    let c = applyCoinStory(charOf('worker'), 1) // 15 SP
    c = ['Art', 'Fishing', 'Riding'].reduce((acc, id) => purchaseSkill(acc, id as SkillId), c)
    expect(availableSkillPoints(c)).toBe(0)

    c = applyCoinStory(c, 0) // back to 10 SP
    expect(purchasedIds(c)).toEqual(['Art', 'Fishing'])
    expect(availableSkillPoints(c)).toBe(0)
  })

  it('refunds purchases orphaned by losing a granted prerequisite', () => {
    let c = purchaseSkill(applyCoinStory(charOf('worker'), STORY.Hiding), 'Sneaking')
    c = applyCoinStory(c, 0)
    expect(purchasedIds(c)).toEqual([])
    expect(availableSkillPoints(c)).toBe(10)
  })
})

describe('class switching with a Coin Story skill', () => {
  it('converts the grant to +5 credit when the new class grants it, and back again', () => {
    const hunter = applyCoinStory(charOf('hunter'), STORY.Tinkering)
    expect(hunter.skillPoints).toBe(5)

    const worker = applyClass(hunter, 'worker')
    expect(owned(worker, 'Tinkering')).toEqual([{ skillId: 'Tinkering', source: 'class' }])
    expect(worker.skillPoints).toBe(15)
    expect(worker.coinStoryIndex).toBe(STORY.Tinkering)

    const backToHunter = applyClass(worker, 'hunter')
    expect(owned(backToHunter, 'Tinkering')).toEqual([{ skillId: 'Tinkering', source: 'coinStory' }])
    expect(backToHunter.skillPoints).toBe(5)
  })

  it('any class switch equals applying the story to the new class from scratch', () => {
    for (const story of [1, 2, 3, 4, 5, 10, 69]) {
      for (const from of CLASS_IDS) {
        for (const to of CLASS_IDS.filter((id) => id !== from)) {
          const switched = applyClass(applyCoinStory(charOf(from), story), to)
          expect(switched).toEqual(applyCoinStory(charOf(to), story))
        }
      }
    }
  })
})

describe('Legacy Artifacts', () => {
  it('is opt-in, secret and masked when rolled', () => {
    expect(charOf('worker').legacyArtifact).toBeNull()
    const c = rollLegacyArtifact(charOf('worker'), indicesRng([7]))
    expect(c.legacyArtifact).toEqual({ index: 7, isSecret: true, revealed: false })
  })

  it('toggles the reveal mask without touching anything else', () => {
    const c = applyLegacyArtifact(charOf('worker'), 31)
    const revealed = setLegacyArtifactRevealed(c, true)
    expect(revealed.legacyArtifact).toEqual({ index: 31, isSecret: true, revealed: true })
    expect({ ...revealed, legacyArtifact: null }).toEqual({ ...c, legacyArtifact: null })
    expect(setLegacyArtifactRevealed(charOf('worker'), true).legacyArtifact).toBeNull()
  })

  it("31 Gran Gran's Grimoire grants a locked Cooking skill, replacing a purchase", () => {
    const bought = purchaseSkill(charOf('worker'), 'Cooking')
    const c = applyLegacyArtifact(bought, 31)
    expect(owned(c, 'Cooking')).toEqual([{ skillId: 'Cooking', source: 'legacyArtifact' }])
    expect(purchaseBlocker(c, 'Cooking')).toBe('owned')
    expect(availableSkillPoints(c)).toBe(10)
  })

  it('40 Lion Cape and 84 Aegis Armor add 5 Defense', () => {
    expect(deriveDefense(charOf('worker'))).toBe(0)
    expect(deriveDefense(applyLegacyArtifact(charOf('worker'), 40))).toBe(5)
    expect(deriveDefense(applyLegacyArtifact(charOf('worker'), 84))).toBe(5)
  })

  it('55 Damocles lowers max Hope by 10, stacking with Coin Story 69', () => {
    const c = applyLegacyArtifact(charOf('worker'), 55)
    expect(c.hope).toEqual({ max: 90, current: 90 })
    expect(applyCoinStory(c, 69).hope).toEqual({ max: 85, current: 85 })
  })

  it('changing or removing (future edit tool) reverts the previous artifact', () => {
    const grimoire = applyLegacyArtifact(applyCoinStory(charOf('worker'), 69), 31)
    const cape = applyLegacyArtifact(grimoire, 40)
    expect(owned(cape, 'Cooking')).toEqual([])
    expect(deriveDefense(cape)).toBe(5)

    const removed = removeLegacyArtifact(applyLegacyArtifact(cape, 55))
    expect(removed).toEqual(applyCoinStory(charOf('worker'), 69))
  })

  it('survives a class switch', () => {
    const c = applyClass(applyLegacyArtifact(charOf('worker'), 31), 'hunter')
    expect(owned(c, 'Cooking')).toEqual([{ skillId: 'Cooking', source: 'legacyArtifact' }])
  })
})
