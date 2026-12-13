import { describe, expect, it } from 'vitest'
import { applyClass, createCharacter } from './creation'
import {
  clearRucksack,
  getTotalDefense,
  inventoryItemLabel,
  itemMechanics,
  rerollRucksack,
  resolveQuantity,
  resolveRucksack,
  selectRucksack,
} from './equipment'
import { constantRng, facesRng, seededRng } from './testing/rng'
import type { Character, ClassId, InventoryItem } from './types'

/** Every d10 shows 5. */
const fives = constantRng(0.45)

const classed = (classId: ClassId): Character =>
  applyClass(createCharacter({ id: 'c1' }, fives), classId)

const summary = (items: readonly InventoryItem[]) =>
  items.map((i) => [i.customName ?? i.name, i.quantity])

describe('resolveQuantity', () => {
  it('returns fixed quantities and rolls dice quantities', () => {
    expect(resolveQuantity(3, fives)).toBe(3)
    expect(resolveQuantity({ count: 2, sides: 10 }, facesRng([7, 9]))).toBe(16)
  })
})

describe('resolveRucksack', () => {
  it('rolls Excavation nails as 3d10 and grants 1 ration', () => {
    const { items, rations } = resolveRucksack('Excavation', facesRng([2, 3, 4]))
    expect(summary(items)).toEqual([
      ['Toolbelt', 1],
      ['Prybar', 1],
      ['Hammer', 1],
      ['Chisel', 1],
      ['Nail', 9],
      ['Torch', 1],
    ])
    expect(rations).toBe(1)
  })

  it('maps custom names and notes onto catalog items', () => {
    const { items } = resolveRucksack('Exertion', fives)
    expect(items).toEqual([
      expect.objectContaining({ catalogItemId: 'custom-item', name: 'Custom Item', customName: 'Rowboat' }),
      expect.objectContaining({ catalogItemId: 'great-weapon', name: 'Great Weapon', customName: 'Great Hammer' }),
      expect.objectContaining({ catalogItemId: 'custom-item', customName: 'Jar of Fireflies', notes: '6 feet of light' }),
    ])
  })

  it('splits Ink & Quill into two items and rolls Examination dice in manifest order', () => {
    const { items, rations } = resolveRucksack('Examination', facesRng([4, 6]))
    expect(summary(items)).toEqual([
      ['Surgical Knife', 1],
      ['Parchment', 1],
      ['Ink', 1],
      ['Quill', 1],
      ['Basic Care Kit', 4],
      ['Medicinal Herbs', 6],
      ['Oil Lamp (uses oil)', 1],
    ])
    expect(items.at(-1)?.notes).toBe('filled')
    expect(rations).toBe(2)
  })

  it('rolls Exploration rations as 1d10, after the torches', () => {
    const { items, rations } = resolveRucksack('Exploration', facesRng([3, 8]))
    expect(items.find((i) => i.catalogItemId === 'torch')?.quantity).toBe(3)
    expect(rations).toBe(8)
  })

  it('grants Hunter ammunition and armor', () => {
    expect(summary(resolveRucksack('Extermination', facesRng([10, 10])).items)).toEqual([
      ['Bow', 1],
      ['Quiver', 1],
      ['Arrows', 20],
      ['Leather', 1],
      ['Short Sword', 1],
      ['Torch', 3],
    ])
    const exhibition = resolveRucksack('Exhibition', facesRng([1]))
    expect(exhibition.items.find((i) => i.catalogItemId === 'powder-shot')?.quantity).toBe(1)
    expect(exhibition.items.find((i) => i.customName === 'Rapier')?.catalogItemId).toBe('hand-weapon')
  })

  it('never puts rations in inventory, and tags rows as unequipped rucksack items with unique IDs', () => {
    for (const id of ['Excommunication', 'Extraction', 'Experimentation'] as const) {
      const { items } = resolveRucksack(id, seededRng(1))
      expect(items.every((i) => i.source === 'rucksack' && !i.equipped)).toBe(true)
      expect(new Set(items.map((i) => i.instanceId)).size).toBe(items.length)
      expect(items.some((i) => i.catalogItemId === 'dried-meal')).toBe(false)
    }
    expect(resolveRucksack('Excommunication', fives).rations).toBe(10)
  })

  it('is reproducible for the same seed', () => {
    expect(resolveRucksack('Exploration', seededRng(7))).toEqual(resolveRucksack('Exploration', seededRng(7)))
  })
})

describe('selectRucksack', () => {
  const purchased: InventoryItem = {
    instanceId: 'p1',
    catalogItemId: 'rope',
    name: 'Rope',
    quantity: 1,
    source: 'purchase',
    equipped: false,
  }

  it('populates inventory and rations', () => {
    const c = selectRucksack(classed('stranger'), 'Excommunication', fives)
    expect(c.rucksackId).toBe('Excommunication')
    expect(summary(c.inventory)).toEqual([
      ['Staff', 1],
      ['Lantern (uses oil)', 1],
      ['Lantern Oil Flask', 5],
    ])
    expect(c.rations).toBe(10)
    expect(c.rucksackRations).toBe(10)
  })

  it('re-selecting the same rucksack does not re-roll', () => {
    const once = selectRucksack(classed('worker'), 'Exploration', fives)
    expect(selectRucksack(once, 'Exploration', seededRng(3))).toBe(once)
  })

  it('switching rucksacks replaces gear and rations but keeps other items and rations', () => {
    const start = { ...classed('worker'), inventory: [purchased], rations: 4 }
    const exploration = selectRucksack(start, 'Exploration', fives)
    expect(exploration.rations).toBe(9)

    const excavation = selectRucksack(exploration, 'Excavation', fives)
    expect(excavation).toEqual(selectRucksack(start, 'Excavation', fives))
    expect(excavation.inventory[0]).toBe(purchased)
    expect(excavation.rations).toBe(5)
  })

  it('rejects rucksacks the class cannot take, and classless characters', () => {
    expect(() => selectRucksack(classed('worker'), 'Extermination', fives)).toThrow(RangeError)
    expect(() => selectRucksack(createCharacter({ id: 'x' }, fives), 'Exploration', fives)).toThrow()
  })
})

describe('rerollRucksack', () => {
  it('re-rolls dice quantities and replaces rucksack gear and rations only', () => {
    const purchased: InventoryItem = {
      instanceId: 'p1',
      catalogItemId: 'rope',
      name: 'Rope',
      quantity: 1,
      source: 'purchase',
      equipped: false,
    }
    const start = { ...classed('worker'), inventory: [purchased], rations: 4 }
    const first = selectRucksack(start, 'Exploration', facesRng([2, 3]))
    expect(first.rations).toBe(7)

    const rerolled = rerollRucksack(first, facesRng([9, 6]))
    expect(rerolled).toEqual(selectRucksack(start, 'Exploration', facesRng([9, 6])))
    expect(rerolled.inventory.find((i) => i.catalogItemId === 'torch')?.quantity).toBe(9)
    expect(rerolled.rations).toBe(10)
    expect(rerolled.rucksackRations).toBe(6)
    expect(rerolled.inventory[0]).toBe(purchased)
  })

  it('throws when no rucksack is selected', () => {
    expect(() => rerollRucksack(classed('worker'), fives)).toThrow()
  })
})

describe('clearRucksack', () => {
  it('removes rucksack gear and rations without going below zero', () => {
    const c = selectRucksack(classed('philosopher'), 'Examination', fives)
    const cleared = clearRucksack({ ...c, rations: 1 })
    expect(cleared).toMatchObject({ rucksackId: null, inventory: [], rations: 0, rucksackRations: 0 })
  })
})

describe('class switching with a rucksack', () => {
  it('drops an ineligible rucksack with its gear and rations', () => {
    const worker = selectRucksack(classed('worker'), 'Exertion', fives)
    expect(applyClass(worker, 'hunter')).toEqual(classed('hunter'))
  })

  it('drops even the shared Exploration rucksack with its gear and rations', () => {
    const worker = selectRucksack(classed('worker'), 'Exploration', fives)
    expect(applyClass(worker, 'hunter')).toEqual(classed('hunter'))
  })

  it('keeps the rucksack when the current class is re-selected', () => {
    const worker = selectRucksack(classed('worker'), 'Exploration', fives)
    expect(applyClass(worker, 'worker')).toEqual(worker)
  })
})

describe('itemMechanics', () => {
  it('lists damage, Defense and special text from the catalog', () => {
    expect(itemMechanics({ catalogItemId: 'great-weapon' })).toEqual([
      'DMG WIL +10',
      'Two-handed, heavy Weapon. Damage +10 on all successful hits.',
    ])
    expect(itemMechanics({ catalogItemId: 'shield' })).toEqual([
      '+2 Defense',
      'Held in off hand. Can be worn on back.',
    ])
    expect(itemMechanics({ catalogItemId: 'leather-armor' })).toEqual(['+1 Defense'])
  })

  it('drops special text that only restates the Defense bonus', () => {
    expect(itemMechanics({ catalogItemId: 'staff' })).toEqual(['DMG WIL', '+1 Defense'])
  })

  it('is empty for plain gear', () => {
    expect(itemMechanics({ catalogItemId: 'rope' })).toEqual([])
    expect(itemMechanics({ catalogItemId: 'custom-item' })).toEqual([])
  })
})

describe('getTotalDefense', () => {
  it('is 0 with no defensive gear', () => {
    expect(getTotalDefense([])).toBe(0)
    expect(getTotalDefense(selectRucksack(classed('worker'), 'Exploration', fives).inventory)).toBe(0)
  })

  it("counts the Hunter's Extermination Leather Armor", () => {
    expect(getTotalDefense(selectRucksack(classed('hunter'), 'Extermination', fives).inventory)).toBe(1)
  })

  it("counts the Stranger's Excommunication Staff", () => {
    expect(getTotalDefense(selectRucksack(classed('stranger'), 'Excommunication', fives).inventory)).toBe(1)
  })

  it('sums every defense-granting item', () => {
    const ids = ['leather-armor', 'shield', 'chain-armor', 'plate-armor', 'staff', 'rope'] as const
    expect(getTotalDefense(ids.map((catalogItemId) => ({ catalogItemId })))).toBe(12)
  })
})

describe('inventoryItemLabel', () => {
  it('uses the custom name, else the catalog name, with a quantity above 1', () => {
    expect(inventoryItemLabel({ catalogItemId: 'hand-weapon', customName: 'Short Sword', quantity: 1 })).toBe(
      'Short Sword',
    )
    expect(inventoryItemLabel({ catalogItemId: 'arrows', quantity: 12 })).toBe('Arrows (12)')
    expect(inventoryItemLabel({ catalogItemId: 'leather-armor', quantity: 1 })).toBe('Leather')
  })
})
