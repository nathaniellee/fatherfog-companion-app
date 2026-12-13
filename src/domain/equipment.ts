/**
 * Rucksack resolution and inventory updates (docs/SPEC.md §3).
 * Pure functions only — every function returns new data.
 */
import { getClass } from './data/classes'
import { getEquipment } from './data/equipment'
import { getRucksack, type RucksackManifestEntry } from './data/rucksacks'
import { rollDice } from './dice'
import type { Character, InventoryItem, Quantity, Rng, RucksackId } from './types'

/** A fixed quantity, or a dice quantity rolled with `rng`. */
export function resolveQuantity(quantity: Quantity, rng: Rng): number {
  return typeof quantity === 'number' ? quantity : rollDice(quantity, rng)
}

export interface ResolvedRucksack {
  items: InventoryItem[]
  rations: number
}

/**
 * Rolls a rucksack's dice quantities and turns its manifest into inventory rows
 * and a ration count. Stackable items (Arrows, Powder Shot) with the same
 * catalog ID and name merge into one row.
 *
 * Instance IDs are `rucksack:<id>:<n>`, stable for a given rucksack, since
 * rucksack rows are always replaced as a set.
 */
export function resolveRucksack(rucksackId: RucksackId, rng: Rng): ResolvedRucksack {
  const grants: RucksackManifestEntry[] = getRucksack(rucksackId).manifest.flatMap((line) => [
    ...line.grants,
  ])

  const items: InventoryItem[] = []
  let rations = 0

  for (const grant of grants) {
    if (grant.kind === 'rations') {
      rations += resolveQuantity(grant.grantRations, rng)
      continue
    }

    const quantity = resolveQuantity(grant.quantity, rng)
    const catalog = getEquipment(grant.catalogItemId)
    const stackWith = catalog.stackable
      ? items.find((i) => i.catalogItemId === grant.catalogItemId && i.customName === grant.customName)
      : undefined
    if (stackWith) {
      stackWith.quantity += quantity
      continue
    }

    items.push({
      instanceId: `rucksack:${rucksackId}:${items.length}`,
      catalogItemId: grant.catalogItemId,
      name: catalog.name,
      ...(grant.customName !== undefined && { customName: grant.customName }),
      ...(grant.notes !== undefined && { notes: grant.notes }),
      quantity,
      source: 'rucksack',
      equipped: false,
    })
  }

  return { items, rations }
}

/** Removes the current rucksack's items and rations, leaving everything else. */
export function clearRucksack(character: Character): Character {
  return {
    ...character,
    rucksackId: null,
    inventory: character.inventory.filter((i) => i.source !== 'rucksack'),
    rations: Math.max(0, character.rations - character.rucksackRations),
    rucksackRations: 0,
  }
}

/**
 * Selects a rucksack for the current class, replacing any previous rucksack's
 * items and rations. Purchased and Guide-granted items are kept.
 *
 * Re-selecting the current rucksack returns the character unchanged, so a
 * stray re-tap does not re-roll its dice quantities.
 *
 * Throws if no class is selected or the rucksack is not eligible for the class.
 */
export function selectRucksack(character: Character, rucksackId: RucksackId, rng: Rng): Character {
  if (!character.classId) {
    throw new Error('Select a class before choosing a rucksack')
  }
  if (!getClass(character.classId).eligibleRucksacks.includes(rucksackId)) {
    throw new RangeError(`Rucksack ${rucksackId} is not available to class ${character.classId}`)
  }
  if (character.rucksackId === rucksackId) {
    return character
  }

  return grantRucksack(character, rucksackId, rng)
}

/**
 * Re-rolls the current rucksack's dice quantities, replacing its items and
 * rations. Purchased and Guide-granted items are kept.
 *
 * Throws if no rucksack is selected.
 */
export function rerollRucksack(character: Character, rng: Rng): Character {
  if (!character.rucksackId) {
    throw new Error('Select a rucksack before re-rolling it')
  }
  return grantRucksack(character, character.rucksackId, rng)
}

/** Replaces any current rucksack's items and rations with a fresh roll of `rucksackId`. */
function grantRucksack(character: Character, rucksackId: RucksackId, rng: Rng): Character {
  const cleared = clearRucksack(character)
  const { items, rations } = resolveRucksack(rucksackId, rng)
  return {
    ...cleared,
    rucksackId,
    inventory: [...cleared.inventory, ...items],
    rations: cleared.rations + rations,
    rucksackRations: rations,
  }
}
