import { describe, expect, it } from 'vitest'
import { CLASSES, classModifierEntries } from './classes'

describe('classModifierEntries', () => {
  it('lists stats then saves in sheet order, skipping zeros', () => {
    expect(classModifierEntries(CLASSES.stranger)).toEqual([
      { kind: 'stat', key: 'intellect', value: 5 },
      { kind: 'stat', key: 'will', value: 5 },
      { kind: 'save', key: 'body', value: -10 },
      { kind: 'save', key: 'mind', value: 40 },
      { kind: 'save', key: 'spirit', value: -10 },
    ])
    expect(classModifierEntries(CLASSES.philosopher)).toEqual([
      { kind: 'stat', key: 'intellect', value: 10 },
      { kind: 'save', key: 'mind', value: 5 },
    ])
  })

  it('omits explicit zero modifiers', () => {
    const cls = { ...CLASSES.worker, statModifiers: { strength: 0 }, saveModifiers: {} }
    expect(classModifierEntries(cls)).toEqual([])
  })
})
