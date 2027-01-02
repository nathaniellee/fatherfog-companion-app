import { describe, expect, it } from 'vitest'
import { createCharacterFromBase } from './creation'
import { getEquipment } from './data/equipment'
import { inventoryItemDescription, inventoryItemName, setInventoryQuantity, sortInventoryByName } from './inventory'
import type { InventoryItem } from './types'

const row = (instanceId: string, item: Partial<InventoryItem>): InventoryItem => ({
  instanceId,
  catalogItemId: 'custom-item',
  name: 'Custom Item',
  quantity: 1,
  source: 'rucksack',
  equipped: false,
  ...item,
})

describe('inventoryItemName', () => {
  it('uses the custom name when present, else the catalog name', () => {
    expect(inventoryItemName({ catalogItemId: 'hand-weapon', customName: 'Rapier' })).toBe('Rapier')
    expect(inventoryItemName({ catalogItemId: 'custom-item', customName: 'Rowboat' })).toBe('Rowboat')
    expect(inventoryItemName({ catalogItemId: 'quill' })).toBe('Quill')
    expect(inventoryItemName({ catalogItemId: 'quill', customName: '' })).toBe('Quill')
  })
})

describe('inventoryItemDescription', () => {
  it('uses the catalog description, except for custom items', () => {
    expect(inventoryItemDescription({ catalogItemId: 'quill' })).toBe(getEquipment('quill').description)
    expect(inventoryItemDescription({ catalogItemId: 'custom-item' })).toBeUndefined()
  })
})

describe('sortInventoryByName', () => {
  it('sorts by display name ignoring case, without changing the original', () => {
    const inventory = [
      row('sword', { catalogItemId: 'hand-weapon', customName: 'Short Sword' }),
      row('quill', { catalogItemId: 'quill' }),
      row('boat', { customName: 'rowboat' }),
    ]
    const original = [...inventory]
    expect(sortInventoryByName(inventory).map((item) => item.instanceId)).toEqual(['quill', 'boat', 'sword'])
    expect(inventory).toEqual(original)
  })
})

describe('setInventoryQuantity', () => {
  const A = row('a', { customName: 'Rowboat', quantity: 3 })
  const B = row('b', { customName: 'Rowboat' })
  const character = {
    ...createCharacterFromBase(
      { id: 't' },
      { strength: 30, intellect: 30, will: 30 },
      { body: 25, mind: 25, spirit: 25 },
    ),
    inventory: [A, B],
  }

  it('changes only the row with that instance ID', () => {
    expect(setInventoryQuantity(character, 'b', 4)).toEqual({ ...character, inventory: [A, { ...B, quantity: 4 }] })
    expect(character.inventory).toEqual([A, B])
  })

  it('removes the row at 0', () => {
    expect(setInventoryQuantity(character, 'a', 0)).toEqual({ ...character, inventory: [B] })
  })

  it.each([3, -1, 1.5, NaN, Infinity])('returns the same character for %d', (quantity) => {
    expect(setInventoryQuantity(character, 'a', quantity)).toBe(character)
  })

  it('returns the same character for an unknown instance ID', () => {
    expect(setInventoryQuantity(character, 'z', 0)).toBe(character)
  })
})
