/** Displaying a saved character's inventory items and changing their quantity (docs/SPEC.md §7). */
import { getEquipment } from './data/equipment'
import type { Character, InventoryItem } from './types'

/** The item's custom name, else its catalog name. */
export function inventoryItemName(item: Pick<InventoryItem, 'catalogItemId' | 'customName'>): string {
  return item.customName || getEquipment(item.catalogItemId).name
}

/** The item's catalog description, or `undefined` if it has none of its own, as with every `custom-item`. */
export function inventoryItemDescription({ catalogItemId }: Pick<InventoryItem, 'catalogItemId'>): string | undefined {
  // The sentinel's catalog description explains the sentinel, not the item.
  return catalogItemId === 'custom-item' ? undefined : getEquipment(catalogItemId).description
}

/** Alphabetical by display name, ignoring case. Returns a new array. */
export function sortInventoryByName(inventory: readonly InventoryItem[]): InventoryItem[] {
  return [...inventory].sort((a, b) => inventoryItemName(a).localeCompare(inventoryItemName(b), 'en'))
}

/**
 * Sets the quantity of one inventory row, as a new character; `0` removes the row.
 * Returns the same `character` when nothing changes: there is no such row, or `quantity`
 * is not an integer, is already the row's quantity, or is negative (ignored rather than
 * raised to 0, so that a mistyped entry never removes the item).
 */
export function setInventoryQuantity(character: Character, instanceId: string, quantity: number): Character {
  if (!Number.isSafeInteger(quantity) || quantity < 0) return character
  const item = character.inventory.find((row) => row.instanceId === instanceId)
  if (!item || item.quantity === quantity) return character
  return {
    ...character,
    inventory:
      quantity === 0
        ? character.inventory.filter((row) => row !== item)
        : character.inventory.map((row) => (row === item ? { ...row, quantity } : row)),
  }
}
