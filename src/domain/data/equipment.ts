/**
 * Equipment catalog (docs/SPEC.md §3, docs/rulebook-equipment.md).
 *
 * `EquipmentId` is derived from the literal IDs below, so any manifest, shop
 * listing, or inventory row that names a missing or misspelled item fails to compile.
 *
 * Deduplicated items (`prybar`, `surgical-knife`, `spear`) appear once, with the
 * other rulebook tables they are printed in listed in `alsoListedIn`.
 */
/** The rulebook table an item is printed in, plus the non-shop categories. */
export type EquipmentCategory = 'general' | 'melee' | 'defensive' | 'ranged' | 'ammunition' | 'custom'

/** Rulebook tables that make up the shop. */
export type ShopTable = Extract<EquipmentCategory, 'general' | 'melee' | 'defensive' | 'ranged'>

/** Scarcity tiers: Plentiful, Common, Scarce, Rare, Very Rare, Unheard of. */
export type AvailabilityPercent = 98 | 80 | 60 | 40 | 20 | 1

/** Shape of a catalog entry before its `id` is narrowed to `EquipmentId`. */
interface CatalogItemData {
  id: string
  name: string
  category: EquipmentCategory
  /** Other rulebook tables this canonical item is also printed in. */
  alsoListedIn?: readonly ShopTable[]
  /** Price in Coin; `null` for items that cannot be bought. */
  cost: number | null
  /** d100 target for a purchase roll; `null` for non-purchasable items. */
  availabilityPercent: AvailabilityPercent | null
  /** `false` items never appear in the shop and are never rolled against scarcity. */
  purchasable: boolean
  /** Stackable items merge into one inventory row per `catalogItemId`. */
  stackable: boolean
  description?: string
  /** Weapon damage, e.g. `"WIL"`, `"WIL +10"`, `"WIL -10"`. */
  damage?: string
  /** Flat Defense granted while equipped. */
  defense?: number
  /** Ranged reload time, e.g. `"4 rounds"`. */
  reload?: string
  /** Ranged ammunition price, e.g. `"10c per 12"`. */
  ammoCost?: string
  special?: string
}

const CATALOG = [
  // -------------------------------------------------------------------------
  // General Equipment (35)
  // -------------------------------------------------------------------------
  {
    id: 'ammo-belt',
    name: 'Ammo Belt',
    category: 'general',
    cost: 35,
    availabilityPercent: 20,
    purchasable: true,
    stackable: false,
    description:
      'A leather belt specifically designed to hold revolver bullets. Reduces revolver reload time to 1 round.',
  },
  {
    id: 'basic-care-kit',
    name: 'Basic Care Kit',
    category: 'general',
    cost: 70,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description:
      'This package of bandages, thread, and utensils adds Advantage [+] to Basic Care or allows Basic Care without the Skill. Expires if healing is successful.',
  },
  {
    id: 'book-tome',
    name: 'Book/Tome',
    category: 'general',
    cost: 150,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    description:
      "Knowledge contained in written form. Books vary in their content and quality. A Tome of Knowledge's contents are determined by the player.",
  },
  {
    id: 'candle',
    name: 'Candle',
    category: 'general',
    cost: 80,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description: 'Illuminates up to 15 feet. Lasts up to 32 hours (or 4 evenings worth).',
  },
  {
    id: 'chisel',
    name: 'Chisel',
    category: 'general',
    cost: 30,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description:
      'Bladed metal hand tool struck with a hammer to cut or shape wood, stone, metal, or other hard materials.',
  },
  {
    id: 'coin',
    name: 'Coin',
    category: 'general',
    cost: 1,
    availabilityPercent: 98,
    purchasable: true,
    stackable: false,
    description: '1 inch in diameter and weighs about 5 grams. 100 Coin weigh about 1lb.',
  },
  {
    id: 'coin-purse',
    name: 'Coin Purse',
    category: 'general',
    cost: 10,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description:
      'A small leather pouch used for carrying Coin. Can carry up to 400 Coin. Remember: 100 Coin weighs about 1lb.',
  },
  {
    id: 'dried-meal',
    name: 'Dried Meal',
    category: 'general',
    cost: 5,
    availabilityPercent: 98,
    purchasable: true,
    stackable: false,
    description:
      'Salted field rations resistant to spoil and rot. Sufficient sustenance for a single person for one day (does not include water).',
  },
  {
    id: 'fishing-rod',
    name: 'Fishing Rod',
    category: 'general',
    cost: 10,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description: 'Fishing +25%. Long and awkward.',
  },
  {
    id: 'hammer',
    name: 'Hammer',
    category: 'general',
    cost: 100,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description: 'Smithing +10%. Blunt Hand Weapon (DMG = WIL).',
    damage: 'WIL',
  },
  {
    id: 'handaxe',
    name: 'Handaxe',
    category: 'general',
    cost: 100,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description: 'Can fell foliage and even trees. Hand Weapon (DMG = WIL).',
    damage: 'WIL',
  },
  {
    id: 'handpick',
    name: 'Handpick',
    category: 'general',
    cost: 100,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description:
      'Similar to a hammer, but one end is a spike. Used for mining. Hand Weapon (DMG = WIL).',
    damage: 'WIL',
  },
  {
    id: 'ink',
    name: 'Ink',
    category: 'general',
    cost: 15,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description: 'Comes with a small corked bottle to contain the black liquid.',
  },
  {
    id: 'instrument',
    name: 'Instrument',
    category: 'general',
    cost: 200,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    description:
      'Price can vary depending on the type of instrument, but 200 Coin is standard. Hearing good music provides a Bit of Hope, once per day.',
  },
  {
    id: 'lantern-candle',
    name: 'Lantern (candle)',
    category: 'general',
    cost: 60,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description:
      'Holds a candle (not included) and helps prevent wind or rain from extinguishing the flame.',
  },
  {
    id: 'lantern-oil',
    name: 'Lantern (uses oil)',
    category: 'general',
    cost: 80,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description:
      'Illuminates 30 feet around the carrier that lasts 8 hours before needing oil refill.',
  },
  {
    id: 'lantern-oil-flask',
    name: 'Lantern Oil Flask',
    category: 'general',
    cost: 10,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description: "Needed to fuel a lantern's continual flame. 1 pint (or 1lb) worth.",
  },
  {
    id: 'lock-pick-kit',
    name: 'Lock Pick Kit',
    category: 'general',
    cost: 105,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    description:
      'A leather wallet filled with an assortment of files and metal picks of various sizes. Required for Lockpicking.',
  },
  {
    id: 'magnifying-lens',
    name: 'Magnifying Lens',
    category: 'general',
    cost: 75,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    description:
      'A convex lens used to enlarge the image of an object or to focus light, if any can be found.',
  },
  {
    id: 'medicinal-herbs',
    name: 'Medicinal Herbs',
    category: 'general',
    cost: 90,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description:
      'When chewed and swallowed, immediately gain a Bit of Hope and Health. Potential side effects if used too much, including Addiction.',
  },
  {
    id: 'nail',
    name: 'Nail',
    category: 'general',
    cost: 2,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description: "Small iron spikes no bigger than a child's pinky.",
  },
  {
    id: 'oil-lamp',
    name: 'Oil Lamp (uses oil)',
    category: 'general',
    cost: 50,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description:
      'Illuminates 15 feet around the carrier that lasts 8 hours before needing oil refill.',
  },
  {
    id: 'parchment',
    name: 'Parchment',
    category: 'general',
    cost: 45,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    description: 'Thin animal skin upon which the user can write with ink.',
  },
  {
    id: 'prybar',
    name: 'Prybar',
    category: 'general',
    alsoListedIn: ['melee'],
    cost: 50,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description:
      'Tinkering +5%. A metal bar with angled ends designed for prying. Hand Weapon (DMG = WIL).',
    damage: 'WIL',
    special: 'Tinkering +5%.',
  },
  {
    id: 'quill',
    name: 'Quill',
    category: 'general',
    cost: 1,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description: 'A feather specifically sized for convenient writing. Literacy recommended.',
  },
  {
    id: 'quiver',
    name: 'Quiver',
    category: 'general',
    cost: 95,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description:
      'A container to provide quick access to arrows or bolts. Reduces bow reload to less just half a round and crossbow reload to 2 rounds.',
  },
  {
    id: 'rope',
    name: 'Rope',
    category: 'general',
    cost: 80,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description: '50 feet of reliable climbing rope.',
  },
  {
    id: 'rucksack',
    name: 'Rucksack',
    category: 'general',
    cost: 70,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description:
      "A simple yet large bag with straps that distributes weight over the user's shoulders.",
  },
  {
    id: 'satchel',
    name: 'Satchel',
    category: 'general',
    cost: 60,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description:
      'A leather bag carried on the shoulder by a single long strap, closed by a flap.',
  },
  {
    id: 'specimen-jar',
    name: 'Specimen Jar',
    category: 'general',
    cost: 25,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description: 'A thick glass jar with a glass lid affixed with metal clasps.',
  },
  {
    id: 'surgical-knife',
    name: 'Surgical Knife',
    category: 'general',
    alsoListedIn: ['melee'],
    cost: 50,
    // Melee table prints 80%; the General table's 60% is canonical.
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description: 'Surgery +10%. A small sharp blade with a handle. Hand Weapon (DMG = WIL -10).',
    damage: 'WIL -10',
    special: 'Surgery +10%.',
  },
  {
    id: 'tinderbox',
    name: 'Tinderbox',
    category: 'general',
    cost: 15,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description: 'Contains wood shavings, flint, and steel to reliably start fires.',
  },
  {
    id: 'toolbelt',
    name: 'Toolbelt',
    category: 'general',
    cost: 75,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    description: 'A leather belt designed to conveniently hold most tools and a nail pouch.',
  },
  {
    id: 'torch',
    name: 'Torch',
    category: 'general',
    cost: 5,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description:
      "Illuminates 30 feet around the carrier. Lasts up to a half hour before it's destroyed.",
  },
  {
    id: 'waterskin',
    name: 'Waterskin',
    category: 'general',
    cost: 60,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    description:
      'Holds up to 1 gallon of liquid; sufficient hydration for one day. Weighs 9 lbs when full.',
  },

  // -------------------------------------------------------------------------
  // Melee Weapons (Prybar and Surgical Knife are above)
  // -------------------------------------------------------------------------
  {
    id: 'great-weapon',
    name: 'Great Weapon',
    category: 'melee',
    cost: 150,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    damage: 'WIL +10',
    special: 'Two-handed, heavy Weapon. Damage +10 on all successful hits.',
  },
  {
    id: 'hand-weapon',
    name: 'Hand Weapon',
    category: 'melee',
    cost: 100,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: 'One-handed Weapon.',
  },
  {
    id: 'hand-weapon-master-crafted',
    name: 'Hand Weapon (master-crafted)',
    category: 'melee',
    cost: 750,
    availabilityPercent: 20,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: 'Finely crafted one-handed Weapon. Advantage [+] on Combat rolls.',
  },
  {
    id: 'knuckle-dusters',
    name: 'Knuckle Dusters',
    category: 'melee',
    cost: 100,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: 'Close quarters only.',
  },
  {
    id: 'spear',
    name: 'Spear',
    category: 'melee',
    alsoListedIn: ['ranged'],
    cost: 25,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: 'Can be used as a Melee or Ranged Weapon.',
  },
  {
    id: 'staff',
    name: 'Staff',
    category: 'melee',
    cost: 10,
    availabilityPercent: 98,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    defense: 1,
    special: '+1 Defense.',
  },

  // -------------------------------------------------------------------------
  // Defensive Gear
  // -------------------------------------------------------------------------
  {
    id: 'leather-armor',
    name: 'Leather',
    category: 'defensive',
    cost: 125,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    defense: 1,
  },
  {
    id: 'shield',
    name: 'Shield',
    category: 'defensive',
    cost: 100,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    defense: 2,
    special: 'Held in off hand. Can be worn on back.',
  },
  {
    id: 'chain-armor',
    name: 'Chain',
    category: 'defensive',
    cost: 200,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    defense: 3,
    special: 'Very loud and heavy. Disadvantage [-] when sneaking.',
  },
  {
    id: 'plate-armor',
    name: 'Plate',
    category: 'defensive',
    cost: 500,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    defense: 5,
    special: 'Loud and very heavy. Disadvantage [-] when sneaking or running.',
  },

  // -------------------------------------------------------------------------
  // Ranged Weapons (Spear is above)
  // -------------------------------------------------------------------------
  {
    id: 'blunderbuss',
    name: 'Blunderbuss',
    category: 'ranged',
    cost: 500,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    damage: 'WIL +20',
    special: 'Firearm. 30 foot blast radius.',
    reload: '4 rounds',
    ammoCost: '10c per 1',
  },
  {
    id: 'bomb',
    name: 'Bomb',
    category: 'ranged',
    cost: 70,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    damage: 'WIL x10',
    special: '1d100 foot blast radius.',
  },
  {
    id: 'bow',
    name: 'Bow',
    category: 'ranged',
    cost: 100,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: 'Half round reload time with a quiver.',
    reload: '1 round',
    ammoCost: '10c per 12',
  },
  {
    id: 'crossbow',
    name: 'Crossbow',
    category: 'ranged',
    cost: 200,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: '2 round reload time with a quiver.',
    reload: '4 rounds',
    ammoCost: '1c',
  },
  {
    id: 'net',
    name: 'Net',
    category: 'ranged',
    cost: 50,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    damage: '-',
    special: 'Immobilizes the target.',
  },
  {
    id: 'revolver',
    name: 'Revolver',
    category: 'ranged',
    cost: 1500,
    availabilityPercent: 1,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: 'Firearm. Ignores Armor. 1 round reload time with an ammo belt.',
    reload: '2 rounds',
    ammoCost: '75c per 6',
  },
  {
    id: 'rifle',
    name: 'Rifle',
    category: 'ranged',
    cost: 500,
    availabilityPercent: 40,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: 'Firearm. Ignores Armor.',
    reload: '4 rounds',
    ammoCost: '10c per 1',
  },
  {
    id: 'sling',
    name: 'Sling',
    category: 'ranged',
    cost: 15,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: 'Requires Weapon Specialty (Sling)',
    reload: '2 rounds',
  },
  {
    id: 'throwing-dagger-star',
    name: 'Throwing Dagger/Star',
    category: 'ranged',
    cost: 50,
    availabilityPercent: 80,
    purchasable: true,
    stackable: false,
    damage: 'WIL',
    special: 'Improvised Weapon if used in melee.',
  },
  {
    id: 'whip',
    name: 'Whip',
    category: 'ranged',
    cost: 50,
    availabilityPercent: 60,
    purchasable: true,
    stackable: false,
    damage: 'WIL -10',
    special: 'Choose to damage or entangle. Useless when adjacent.',
  },

  // -------------------------------------------------------------------------
  // Ammunition (bought via the weapon's ammo cost, not as single units)
  // -------------------------------------------------------------------------
  {
    id: 'arrows',
    name: 'Arrows',
    category: 'ammunition',
    cost: null,
    availabilityPercent: null,
    purchasable: false,
    stackable: true,
    description: 'Ammunition for Bow (10c per 12).',
  },
  {
    id: 'powder-shot',
    name: 'Powder Shot',
    category: 'ammunition',
    cost: null,
    availabilityPercent: null,
    purchasable: false,
    stackable: true,
    description: 'Blackpowder ammunition for Rifle/Blunderbuss (10c per 1).',
  },

  // -------------------------------------------------------------------------
  // Generic sentinel for non-shop rucksack items
  // -------------------------------------------------------------------------
  {
    id: 'custom-item',
    name: 'Custom Item',
    category: 'custom',
    cost: null,
    availabilityPercent: null,
    purchasable: false,
    stackable: false,
    description: 'Non-shop rucksack item; the name lives in customName.',
  },
] as const satisfies readonly CatalogItemData[]

/** Every catalog ID as a literal union, e.g. `'hand-weapon'`. */
export type EquipmentId = (typeof CATALOG)[number]['id']

export interface EquipmentCatalogItem extends CatalogItemData {
  id: EquipmentId
}

/** All catalog items in rulebook order. */
export const EQUIPMENT_CATALOG: readonly EquipmentCatalogItem[] = CATALOG

/** Catalog lookup by ID. */
export const EQUIPMENT_BY_ID: Readonly<Record<EquipmentId, EquipmentCatalogItem>> =
  Object.fromEntries(EQUIPMENT_CATALOG.map((item) => [item.id, item])) as Record<
    EquipmentId,
    EquipmentCatalogItem
  >

export function getEquipment(id: EquipmentId): EquipmentCatalogItem {
  return EQUIPMENT_BY_ID[id]
}

/** True if `id` names a catalog item (for validating untrusted input, e.g. a loaded save). */
export function isEquipmentId(id: string): id is EquipmentId {
  return Object.hasOwn(EQUIPMENT_BY_ID, id)
}
