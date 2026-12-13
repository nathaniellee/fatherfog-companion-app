/**
 * Class rucksacks (docs/SPEC.md §3, docs/rulebook-equipment.md §1).
 *
 * Each manifest line pairs the `displayLabel` shown on the selection card with
 * the typed grants it produces. Most lines have one grant; a compound line such
 * as *Ink & Quill* has one grant per inventory item.
 */
import type { Quantity, RucksackId } from '../types'
import type { EquipmentId } from './equipment'

interface ItemGrantBase {
  kind: 'item'
  quantity: Quantity
  /** Extra detail shown with the item, e.g. `"6 feet of light"`. */
  notes?: string
}

/** `customName` is required for `custom-item`, since it is the only name the item has. */
type ItemIdentity =
  | { catalogItemId: Exclude<EquipmentId, 'custom-item'>; customName?: string }
  | { catalogItemId: 'custom-item'; customName: string }

export type ItemGrant = ItemGrantBase & ItemIdentity

/** Rations go to `character.rations`, never to `inventory`. */
export interface RationsGrant {
  kind: 'rations'
  grantRations: Quantity
}

export type RucksackManifestEntry = ItemGrant | RationsGrant

export interface RucksackManifestLine {
  /** Text shown on the selection card. */
  displayLabel: string
  grants: readonly [RucksackManifestEntry, ...RucksackManifestEntry[]]
}

export interface RucksackDefinition {
  id: RucksackId
  manifest: readonly RucksackManifestLine[]
}

const d10 = (count: number): Quantity => ({ count, sides: 10 })

/** A line with exactly one item grant. */
function item(
  displayLabel: string,
  grant: Omit<ItemGrantBase, 'kind' | 'quantity'> & { quantity?: Quantity } & ItemIdentity,
): RucksackManifestLine {
  return { displayLabel, grants: [{ kind: 'item', quantity: 1, ...grant }] }
}

function rations(displayLabel: string, grantRations: Quantity): RucksackManifestLine {
  return { displayLabel, grants: [{ kind: 'rations', grantRations }] }
}

/** The nine rucksacks; `Exploration` is shared by every class. */
export const RUCKSACKS: Readonly<Record<RucksackId, RucksackDefinition>> = {
  // The Worker
  Excavation: {
    id: 'Excavation',
    manifest: [
      item('Toolbelt', { catalogItemId: 'toolbelt' }),
      item('Prybar', { catalogItemId: 'prybar' }),
      item('Hammer', { catalogItemId: 'hammer' }),
      item('Chisel', { catalogItemId: 'chisel' }),
      item('Nails (3d10)', { catalogItemId: 'nail', quantity: d10(3) }),
      item('1 Torch', { catalogItemId: 'torch' }),
      rations('1 Ration', 1),
    ],
  },
  Exertion: {
    id: 'Exertion',
    manifest: [
      item('Rowboat', { catalogItemId: 'custom-item', customName: 'Rowboat' }),
      item('Great Hammer', { catalogItemId: 'great-weapon', customName: 'Great Hammer' }),
      item('Jar of Fireflies (6 feet of light)', {
        catalogItemId: 'custom-item',
        customName: 'Jar of Fireflies',
        notes: '6 feet of light',
      }),
      rations('1 Ration', 1),
    ],
  },

  // Shared by all classes
  Exploration: {
    id: 'Exploration',
    manifest: [
      item('Handaxe', { catalogItemId: 'handaxe' }),
      item('Rope (50 feet)', { catalogItemId: 'rope' }),
      item('Torches (1d10)', { catalogItemId: 'torch', quantity: d10(1) }),
      item('Tinderbox', { catalogItemId: 'tinderbox' }),
      rations('Rations (1d10)', d10(1)),
    ],
  },

  // The Philosopher
  Examination: {
    id: 'Examination',
    manifest: [
      item('Surgical Knife', { catalogItemId: 'surgical-knife' }),
      item('Parchment', { catalogItemId: 'parchment' }),
      {
        displayLabel: 'Ink & Quill',
        grants: [
          { kind: 'item', catalogItemId: 'ink', quantity: 1 },
          { kind: 'item', catalogItemId: 'quill', quantity: 1 },
        ],
      },
      item('Basic Care Kits (1d10)', { catalogItemId: 'basic-care-kit', quantity: d10(1) }),
      item('Medicinal Herbs (1d10)', { catalogItemId: 'medicinal-herbs', quantity: d10(1) }),
      item('Oil Lamp (filled)', { catalogItemId: 'oil-lamp', notes: 'filled' }),
      rations('2 Rations', 2),
    ],
  },
  Experimentation: {
    id: 'Experimentation',
    manifest: [
      item('A Good Shovel', { catalogItemId: 'custom-item', customName: 'A Good Shovel' }),
      item('3 Specimen Jars', { catalogItemId: 'specimen-jar', quantity: 3 }),
      item('Magnifying Lens', { catalogItemId: 'magnifying-lens' }),
      item('1 Candle', { catalogItemId: 'candle' }),
      item("3 Tomes of Knowledge (player's choice)", {
        catalogItemId: 'book-tome',
        customName: 'Tome of Knowledge',
        quantity: 3,
      }),
      rations('1 Ration', 1),
    ],
  },

  // The Stranger
  Extraction: {
    id: 'Extraction',
    manifest: [
      item('Whip', { catalogItemId: 'whip' }),
      item('Knuckle Dusters', { catalogItemId: 'knuckle-dusters' }),
      item('Lock Pick Kit', { catalogItemId: 'lock-pick-kit' }),
      item('Face Scarf', { catalogItemId: 'custom-item', customName: 'Face Scarf' }),
      item('Throwing Daggers (1d10)', {
        catalogItemId: 'throwing-dagger-star',
        customName: 'Throwing Dagger',
        quantity: d10(1),
      }),
      item('1 Torch', { catalogItemId: 'torch' }),
      rations('2 Rations', 2),
    ],
  },
  Excommunication: {
    id: 'Excommunication',
    manifest: [
      item('Staff', { catalogItemId: 'staff' }),
      item('Lantern', { catalogItemId: 'lantern-oil' }),
      item('Lantern Oil Flasks (1d10)', { catalogItemId: 'lantern-oil-flask', quantity: d10(1) }),
      rations('10 Rations', 10),
    ],
  },

  // The Hunter
  Extermination: {
    id: 'Extermination',
    manifest: [
      item('Bow', { catalogItemId: 'bow' }),
      item('Quiver', { catalogItemId: 'quiver' }),
      item('Arrows (2d10)', { catalogItemId: 'arrows', quantity: d10(2) }),
      item('Leather Armor', { catalogItemId: 'leather-armor' }),
      item('Short Sword', { catalogItemId: 'hand-weapon', customName: 'Short Sword' }),
      item('3 Torches', { catalogItemId: 'torch', quantity: 3 }),
      rations('2 Rations', 2),
    ],
  },
  Exhibition: {
    id: 'Exhibition',
    manifest: [
      item('Rifle', { catalogItemId: 'rifle' }),
      item('Ammo Pouch', { catalogItemId: 'custom-item', customName: 'Ammo Pouch' }),
      item('Powder Shot (1d10)', { catalogItemId: 'powder-shot', quantity: d10(1) }),
      item('Rapier', { catalogItemId: 'hand-weapon', customName: 'Rapier' }),
      item('Tinderbox', { catalogItemId: 'tinderbox' }),
      rations('1 Ration', 1),
    ],
  },
}

export function getRucksack(id: RucksackId): RucksackDefinition {
  return RUCKSACKS[id]
}

/** The manifest's display labels as one comma-delimited line, e.g. `"Toolbelt, Prybar, …"`. */
export function formatRucksackManifest(id: RucksackId): string {
  return getRucksack(id)
    .manifest.map((line) => line.displayLabel)
    .join(', ')
}
