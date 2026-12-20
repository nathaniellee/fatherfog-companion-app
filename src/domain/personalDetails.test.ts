import { describe, expect, it } from 'vitest'
import { applyClass, createCharacterFromBase } from './creation'
import {
  PRONOUN_PRESETS,
  finalizePersonalDetails,
  personalDetailsComplete,
  randomPronouns,
  rollPronouns,
  setName,
  setPronouns,
} from './personalDetails'
import { facesRng, seededRng } from './testing/rng'

const character = () =>
  applyClass(
    createCharacterFromBase({ id: 't' }, { strength: 30, intellect: 30, will: 30 }, { body: 25, mind: 25, spirit: 25 }),
    'worker',
  )

describe('pronoun presets', () => {
  it('are exactly the five allowed options', () => {
    expect(PRONOUN_PRESETS).toEqual(['HE / HIM', 'SHE / HER', 'THEY / THEM', 'HE / THEY', 'SHE / THEY'])
  })

  it('randomPronouns only ever returns a preset, and can return each one', () => {
    const rng = seededRng(42)
    const seen = new Set<string>()
    for (let i = 0; i < 500; i += 1) {
      const pronouns = randomPronouns(rng)
      expect(PRONOUN_PRESETS).toContain(pronouns)
      seen.add(pronouns)
    }
    expect(seen).toEqual(new Set(PRONOUN_PRESETS))
  })

  it('maps the injected RNG onto the preset list in order', () => {
    const rng = facesRng([1, 2, 3, 4, 5], PRONOUN_PRESETS.length)
    expect(PRONOUN_PRESETS.map(() => randomPronouns(rng))).toEqual([...PRONOUN_PRESETS])
  })

  it('rollPronouns replaces any custom pronouns with a preset', () => {
    const rolled = rollPronouns({ ...character(), pronouns: 'xe / xem' }, facesRng([3], 5))
    expect(rolled.pronouns).toBe('THEY / THEM')
  })
})

describe('personal details completion', () => {
  it('starts with an empty name and pronouns', () => {
    expect(character()).toMatchObject({ name: '', pronouns: '' })
  })

  it.each(['', '   ', '\t\n'])('is incomplete for the blank name %j', (name) => {
    expect(personalDetailsComplete(setName(setPronouns(character(), 'SHE / HER'), name))).toBe(false)
  })

  it.each(['', '   ', '\t\n'])('is incomplete for the blank pronouns %j', (pronouns) => {
    expect(personalDetailsComplete(setPronouns(setName(character(), 'Wren'), pronouns))).toBe(false)
  })

  it('is complete once both name and pronouns are entered', () => {
    expect(personalDetailsComplete(setPronouns(setName(character(), 'Wren'), 'xe / xem'))).toBe(true)
  })

  it('finalizing trims the name and pronouns', () => {
    const finalized = finalizePersonalDetails({ ...character(), name: '  Wren ', pronouns: ' xe / xem  ' })
    expect(finalized).toMatchObject({ name: 'Wren', pronouns: 'xe / xem' })
  })
})
