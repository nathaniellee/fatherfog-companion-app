import { describe, expect, expectTypeOf, it } from 'vitest'
import { EQUIPMENT_BY_ID, EQUIPMENT_CATALOG, getEquipment, type EquipmentId } from './equipment'
import { RUCKSACKS, type ItemGrant } from './rucksacks'
import type { RucksackId } from '../types'

const byCategory = (category: string) => EQUIPMENT_CATALOG.filter((i) => i.category === category)

describe('EQUIPMENT_CATALOG', () => {
  it('has unique IDs and a lookup for each', () => {
    const ids = EQUIPMENT_CATALOG.map((i) => i.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(Object.keys(EQUIPMENT_BY_ID)).toHaveLength(ids.length)
  })

  it('has the expected table sizes', () => {
    expect(byCategory('general')).toHaveLength(35)
    // 8 printed melee items, Prybar and Surgical Knife shared with General.
    expect(byCategory('melee')).toHaveLength(6)
    expect(byCategory('defensive')).toHaveLength(4)
    // 11 printed ranged items, Spear shared with Melee.
    expect(byCategory('ranged')).toHaveLength(10)
    expect(byCategory('ammunition').map((i) => i.id)).toEqual(['arrows', 'powder-shot'])
    expect(byCategory('custom').map((i) => i.id)).toEqual(['custom-item'])
    expect(EQUIPMENT_CATALOG).toHaveLength(58)
  })

  it('stores deduplicated items once with canonical values', () => {
    expect(getEquipment('surgical-knife')).toMatchObject({
      cost: 50,
      damage: 'WIL -10',
      special: 'Surgery +10%.',
      availabilityPercent: 60,
      alsoListedIn: ['melee'],
    })
    expect(getEquipment('prybar')).toMatchObject({ cost: 50, damage: 'WIL', availabilityPercent: 80 })
    expect(getEquipment('spear')).toMatchObject({ cost: 25, alsoListedIn: ['ranged'] })
  })

  it('preserves weapon and armor stats', () => {
    expect(getEquipment('great-weapon')).toMatchObject({ cost: 150, damage: 'WIL +10' })
    expect(getEquipment('revolver')).toMatchObject({ cost: 1500, availabilityPercent: 1, reload: '2 rounds', ammoCost: '75c per 6' })
    expect(getEquipment('plate-armor')).toMatchObject({ cost: 500, defense: 5 })
    expect(getEquipment('shield')).toMatchObject({ defense: 2 })
    expect(getEquipment('staff')).toMatchObject({ defense: 1, availabilityPercent: 98 })
  })

  it('makes non-purchasable items unpriced, and only ammunition stackable', () => {
    for (const item of EQUIPMENT_CATALOG) {
      expect(item.purchasable).toBe(item.cost !== null)
      expect(item.purchasable).toBe(item.availabilityPercent !== null)
      expect(item.stackable).toBe(item.category === 'ammunition')
    }
    expect(getEquipment('dried-meal').purchasable).toBe(true)
  })

  it('types IDs as a literal union', () => {
    expectTypeOf<'hand-weapon'>().toExtend<EquipmentId>()
    expectTypeOf<'hand-wepon'>().not.toExtend<EquipmentId>()
    expectTypeOf<string>().not.toExtend<EquipmentId>()
  })
})

describe('RUCKSACKS', () => {
  const ALL: readonly RucksackId[] = [
    'Excavation',
    'Exertion',
    'Exploration',
    'Examination',
    'Experimentation',
    'Extraction',
    'Excommunication',
    'Extermination',
    'Exhibition',
  ]

  it('defines all nine rucksacks, keyed by their own ID', () => {
    expect(Object.keys(RUCKSACKS).sort()).toEqual([...ALL].sort())
    for (const id of ALL) expect(RUCKSACKS[id].id).toBe(id)
  })

  it('grants rations in every rucksack', () => {
    for (const id of ALL) {
      const grants = RUCKSACKS[id].manifest.flatMap((l) => l.grants)
      expect(grants.some((g) => g.kind === 'rations')).toBe(true)
    }
  })

  it('names every custom-item and never grants purchasable-only rations items', () => {
    for (const id of ALL) {
      for (const g of RUCKSACKS[id].manifest.flatMap((l) => l.grants)) {
        if (g.kind !== 'item') continue
        if (g.catalogItemId === 'custom-item') expect(g.customName).toBeTruthy()
        expect(g.catalogItemId).not.toBe('dried-meal')
      }
    }
  })

  it('has the expected selection-card labels', () => {
    expect(RUCKSACKS.Exertion.manifest.map((l) => l.displayLabel)).toEqual([
      'Rowboat',
      'Great Hammer',
      'Jar of Fireflies (6 feet of light)',
      '1 Ration',
    ])
    expect(RUCKSACKS.Examination.manifest.map((l) => l.displayLabel)).toEqual([
      'Surgical Knife',
      'Parchment',
      'Ink & Quill',
      'Basic Care Kits (1d10)',
      'Medicinal Herbs (1d10)',
      'Oil Lamp (filled)',
      '2 Rations',
    ])
  })

  it('requires customName for custom-item at compile time', () => {
    // @ts-expect-error custom-item without customName
    const bad: ItemGrant = { kind: 'item', catalogItemId: 'custom-item', quantity: 1 }
    // @ts-expect-error misspelled catalog ID
    const typo: ItemGrant = { kind: 'item', catalogItemId: 'hand-wepon', quantity: 1 }
    expect([bad, typo]).toHaveLength(2)
  })
})
