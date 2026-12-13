# Fatherfog 0e Equipment & Rucksack Reference Data

## Implementation & Normalization Notes

- **Canonical Deduplication:**
  - `Surgical Knife` appears in both General Equipment (`60%`) and Melee Weapons (`80%`). Use **`60%`** (`Scarce`) as the canonical `availabilityPercent` alongside `cost: 50`, `damage: "WIL -10"`, and `special: "Surgery +10%"`.
  - `Prybar` appears in both General Equipment and Melee Weapons (`cost: 50`, `damage: "WIL"`, `special: "Tinkering +5%"`, `availabilityPercent: 80`). Store once under canonical ID `prybar`.
  - `Spear` appears in both Melee Weapons and Ranged Weapons (`cost: 25`, `damage: "WIL"`, `special: "Can be used as a Melee or Ranged Weapon."`, `availabilityPercent: 80`). Store once under canonical ID `spear`.
- **Excluded Non-Catalog Rows:** `Unarmed`, `Improvised (melee)`, `Improvised (thrown)`, `(Off-Hand Weapon)`, and `Armor Fitting` are rules mechanics/modifiers rather than catalog items and are omitted from `EQUIPMENT_CATALOG`.
- **Generic / Bespoke Sentinel (`custom-item`):** Used for non-shop rucksack items (`Rowboat`, `Jar of Fireflies`, `A Good Shovel`, `Face Scarf`, `Ammo Pouch`) and future Guide-granted bespoke items (`category: 'custom'`, `purchasable: false`, `cost: null`, `availabilityPercent: null`).
- **Rations Tracking:** Rucksack ration entries (`{ kind: 'rations', ... }`) increment the character sheet's dedicated `rations` field directly rather than creating inventory line items. (`Dried Meal` remains in `EQUIPMENT_CATALOG` for future shop purchases, which will increment `character.rations` rather than adding an inventory row.)
- **Compound Rucksack Entries:** *Examination*'s `Ink & Quill` grants `1 Ink` (`ink`) and `1 Quill` (`quill`) as separate inventory items.
- **Ammunition Items:** `Arrows` and `Powder Shot` are modeled as stackable `'ammunition'` catalog entries (`purchasable: false` for individual units; bundle prices noted on Bow/Rifle) so dice-rolled rucksack quantities (`2d10`, `1d10`) instantiate properly.

---

## 1. Class Rucksack Options

### The Worker
- **Excavation**
  - Toolbelt (`toolbelt`, qty `1`)
  - Prybar (`prybar`, qty `1`)
  - Hammer (`hammer`, qty `1`)
  - Chisel (`chisel`, qty `1`)
  - Nails (3d10) (`nail`, qty `3d10`)
  - 1 Torch (`torch`, qty `1`)
  - 1 Ration (`rations`, qty `1`)
- **Exertion**
  - Rowboat (`custom-item`, `customName: "Rowboat"`, qty `1`)
  - Great Hammer (`great-weapon`, `customName: "Great Hammer"`, qty `1`)
  - Jar of Fireflies (6 feet of light) (`custom-item`, `customName: "Jar of Fireflies"`, `notes: "6 feet of light"`, qty `1`)
  - 1 Ration (`rations`, qty `1`)
- **Exploration**
  - Handaxe (`handaxe`, qty `1`)
  - Rope (50 feet) (`rope`, qty `1`)
  - Torches (1d10) (`torch`, qty `1d10`)
  - Tinderbox (`tinderbox`, qty `1`)
  - Rations (1d10) (`rations`, qty `1d10`)

### The Philosopher
- **Examination**
  - Surgical Knife (`surgical-knife`, qty `1`)
  - Parchment (`parchment`, qty `1`)
  - Ink & Quill (`ink`, qty `1` + `quill`, qty `1`)
  - Basic Care Kits (1d10) (`basic-care-kit`, qty `1d10`)
  - Medicinal Herbs (1d10) (`medicinal-herbs`, qty `1d10`)
  - Oil Lamp (filled) (`oil-lamp`, `notes: "filled"`, qty `1`)
  - 2 Rations (`rations`, qty `2`)
- **Experimentation**
  - A Good Shovel (`custom-item`, `customName: "A Good Shovel"`, qty `1`)
  - 3 Specimen Jars (`specimen-jar`, qty `3`)
  - Magnifying Lens (`magnifying-lens`, qty `1`)
  - 1 Candle (`candle`, qty `1`)
  - 3 Tomes of Knowledge (player's choice) (`book-tome`, `customName: "Tome of Knowledge"`, qty `3`)
  - 1 Ration (`rations`, qty `1`)
- **Exploration**
  - Handaxe (`handaxe`, qty `1`)
  - Rope (50 feet) (`rope`, qty `1`)
  - Torches (1d10) (`torch`, qty `1d10`)
  - Tinderbox (`tinderbox`, qty `1`)
  - Rations (1d10) (`rations`, qty `1d10`)

### The Stranger
- **Extraction**
  - Whip (`whip`, qty `1`)
  - Knuckle Dusters (`knuckle-dusters`, qty `1`)
  - Lock Pick Kit (`lock-pick-kit`, qty `1`)
  - Face Scarf (`custom-item`, `customName: "Face Scarf"`, qty `1`)
  - Throwing Daggers (1d10) (`throwing-dagger-star`, `customName: "Throwing Dagger"`, qty `1d10`)
  - 1 Torch (`torch`, qty `1`)
  - 2 Rations (`rations`, qty `2`)
- **Excommunication**
  - Staff (`staff`, qty `1`)
  - Lantern (`lantern-oil`, qty `1`)
  - Lantern Oil Flasks (1d10) (`lantern-oil-flask`, qty `1d10`)
  - 10 Rations (`rations`, qty `10`)
- **Exploration**
  - Handaxe (`handaxe`, qty `1`)
  - Rope (50 feet) (`rope`, qty `1`)
  - Torches (1d10) (`torch`, qty `1d10`)
  - Tinderbox (`tinderbox`, qty `1`)
  - Rations (1d10) (`rations`, qty `1d10`)

### The Hunter
- **Extermination**
  - Bow (`bow`, qty `1`)
  - Quiver (`quiver`, qty `1`)
  - Arrows (2d10) (`arrows`, qty `2d10`)
  - Leather Armor (`leather-armor`, qty `1`)
  - Short Sword (`hand-weapon`, `customName: "Short Sword"`, qty `1`)
  - 3 Torches (`torch`, qty `3`)
  - 2 Rations (`rations`, qty `2`)
- **Exhibition**
  - Rifle (`rifle`, qty `1`)
  - Ammo Pouch (`custom-item`, `customName: "Ammo Pouch"`, qty `1`)
  - Powder Shot (1d10) (`powder-shot`, qty `1d10`)
  - Rapier (`hand-weapon`, `customName: "Rapier"`, qty `1`)
  - Tinderbox (`tinderbox`, qty `1`)
  - 1 Ration (`rations`, qty `1`)
- **Exploration**
  - Handaxe (`handaxe`, qty `1`)
  - Rope (50 feet) (`rope`, qty `1`)
  - Torches (1d10) (`torch`, qty `1d10`)
  - Tinderbox (`tinderbox`, qty `1`)
  - Rations (1d10) (`rations`, qty `1d10`)

---

## 2. General Equipment (35 items)

| Equipment | Cost (c) | Description | Availability |
| :--- | :---: | :--- | :---: |
| Ammo Belt | 35 | A leather belt specifically designed to hold revolver bullets. Reduces revolver reload time to 1 round. | 20% |
| Basic Care Kit | 70 | This package of bandages, thread, and utensils adds Advantage [+] to Basic Care or allows Basic Care without the Skill. Expires if healing is successful. | 60% |
| Book/Tome | 150 | Knowledge contained in written form. Books vary in their content and quality. *Note: A Tome of Knowledge's contents are determined by the player.* | 40% |
| Candle | 80 | Illuminates up to 15 feet. Lasts up to 32 hours (or 4 evenings worth). | 60% |
| Chisel | 30 | Bladed metal hand tool struck with a hammer to cut or shape wood, stone, metal, or other hard materials. | 60% |
| Coin | 1 | 1 inch in diameter and weighs about 5 grams. 100 Coin weigh about 1lb. | 98% |
| Coin Purse | 10 | A small leather pouch used for carrying Coin. Can carry up to 400 Coin. *Remember: 100 Coin weighs about 1lb.* | 80% |
| Dried Meal | 5 | Salted field rations resistant to spoil and rot. Sufficient sustenance for a single person for one day (does not include water). | 98% |
| Fishing Rod | 10 | Fishing +25%. Long and awkward. | 80% |
| Hammer | 100 | Smithing +10%. Blunt Hand Weapon (DMG = WIL). | 80% |
| Handaxe | 100 | Can fell foliage and even trees. Hand Weapon (DMG = WIL). | 80% |
| Handpick | 100 | Similar to a hammer, but one end is a spike. Used for mining. Hand Weapon (DMG = WIL). | 80% |
| Ink | 15 | Comes with a small corked bottle to contain the black liquid. | 60% |
| Instrument | 200 | Price can vary depending on the type of instrument, but 200 Coin is standard. Hearing good music provides a Bit of Hope, once per day. | 40% |
| Lantern (candle) | 60 | Holds a candle (not included) and helps prevent wind or rain from extinguishing the flame. | 80% |
| Lantern (uses oil) | 80 | Illuminates 30 feet around the carrier that lasts 8 hours before needing oil refill. | 80% |
| Lantern Oil Flask | 10 | Needed to fuel a lantern's continual flame. 1 pint (or 1lb) worth. | 80% |
| Lock Pick Kit | 105 | A leather wallet filled with an assortment of files and metal picks of various sizes. Required for Lockpicking. | 40% |
| Magnifying Lens | 75 | A convex lens used to enlarge the image of an object or to focus light, if any can be found. | 40% |
| Medicinal Herbs | 90 | When chewed and swallowed, immediately gain a Bit of Hope and Health. Potential side effects if used too much, including Addiction. | 60% |
| Nail | 2 | Small iron spikes no bigger than a child's pinky. | 60% |
| Oil Lamp (uses oil) | 50 | Illuminates 15 feet around the carrier that lasts 8 hours before needing oil refill. | 60% |
| Parchment | 45 | Thin animal skin upon which the user can write with ink. | 40% |
| Prybar | 50 | Tinkering +5%. A metal bar with angled ends designed for prying. Hand Weapon (DMG = WIL). | 80% |
| Quill | 1 | A feather specifically sized for convenient writing. Literacy recommended. | 60% |
| Quiver | 95 | A container to provide quick access to arrows or bolts. Reduces bow reload to less just half a round and crossbow reload to 2 rounds. | 60% |
| Rope | 80 | 50 feet of reliable climbing rope. | 80% |
| Rucksack | 70 | A simple yet large bag with straps that distributes weight over the user's shoulders. | 80% |
| Satchel | 60 | A leather bag carried on the shoulder by a single long strap, closed by a flap. | 80% |
| Specimen Jar | 25 | A thick glass jar with a glass lid affixed with metal clasps. | 60% |
| Surgical Knife | 50 | Surgery +10%. A small sharp blade with a handle. Hand Weapon (DMG = WIL -10). | 60% |
| Tinderbox | 15 | Contains wood shavings, flint, and steel to reliably start fires. | 80% |
| Toolbelt | 75 | A leather belt designed to conveniently hold most tools and a nail pouch. | 60% |
| Torch | 5 | Illuminates 30 feet around the carrier. Lasts up to a half hour before it's destroyed. | 80% |
| Waterskin | 60 | Holds up to 1 gallon of liquid; sufficient hydration for one day. Weighs 9 lbs when full. | 80% |

---

## 3. Melee Weapons (8 catalog items; 2 non-catalog rules entries)

| Melee Weapon | Cost (c) | DMG | Special | Availability | Catalog Status |
| :--- | :---: | :---: | :--- | :---: | :---: |
| Great Weapon | 150 | WIL +10 | Two-handed, heavy Weapon. Damage +10 on all successful hits. | 60% | Catalog (`melee`) |
| Hand Weapon | 100 | WIL | One-handed Weapon. | 80% | Catalog (`melee`) |
| Hand Weapon (master-crafted) | 750 | WIL | Finely crafted one-handed Weapon. Advantage [+] on Combat rolls. | 20% | Catalog (`melee`) |
| Knuckle Dusters | 100 | WIL | Close quarters only. | 40% | Catalog (`melee`) |
| Prybar | 50 | WIL | Tinkering +5%. | 80% | Deduplicated with General (`prybar`) |
| Spear | 25 | WIL | Can be used as a Ranged Weapon. | 80% | Catalog (`melee`, also usable ranged) |
| Staff | 10 | WIL | +1 Defense. | 98% | Catalog (`melee`) |
| Surgical Knife | 50 | WIL -10 | Surgery +10%. | 60% (canonical) | Deduplicated with General (`surgical-knife`) |
| Unarmed | - | Bit of WIL | Close quarters only. | - | Excluded (rules mechanic) |
| Improvised (melee) | - | WIL | Disadvantage [-] on Combat rolls. | ? | Excluded (rules mechanic) |

---

## 4. Defensive Gear (4 catalog items; 2 non-catalog rules entries)

| Armor | Cost (c) | Defense | Special | Availability | Catalog Status |
| :--- | :---: | :---: | :--- | :---: | :---: |
| Leather | 125 | 1 | - | 80% | Catalog (`armor`) |
| Shield | 100 | 2 | Held in off hand. Can be worn on back. | 80% | Catalog (`armor`) |
| Chain | 200 | 3 | Very loud and heavy. Disadvantage [-] when sneaking. | 60% | Catalog (`armor`) |
| Plate | 500 | 5 | Loud and very heavy. Disadvantage [-] when sneaking or running. | 40% | Catalog (`armor`) |
| Armor Fitting | 1d100 | - | Refitting Armor costs vary depending on the work. Increasing sizes always costs double of decreasing. | 80% | Excluded (service modifier) |
| (Off-Hand Weapon) | ? | 1 | - | ? | Excluded (rules mechanic) |

---

## 5. Ranged Weapons (11 catalog items; 1 non-catalog rules entry)

| Ranged Weapon | Cost (c) | DMG | Special | Reload | Ammo Cost | Availability | Catalog Status |
| :--- | :---: | :---: | :--- | :---: | :---: | :---: | :---: |
| Blunderbuss | 500 | WIL +20 | Firearm. 30 foot blast radius. | 4 rounds | 10c per 1 | 40% | Catalog (`ranged`) |
| Bomb | 70 | WIL x10 | 1d100 foot blast radius. | - | - | 40% | Catalog (`ranged`) |
| Bow | 100 | WIL | Half round reload time with a quiver. | 1 round | 10c per 12 | 80% | Catalog (`ranged`) |
| Crossbow | 200 | WIL | 2 round reload time with a quiver. | 4 rounds | 1c | 60% | Catalog (`ranged`) |
| Net | 50 | - | Immobilizes the target. | - | - | 80% | Catalog (`ranged`) |
| Revolver | 1500 | WIL | Firearm. Ignores Armor. 1 round reload time with an ammo belt. | 2 rounds | 75c per 6 | 1% | Catalog (`ranged`) |
| Rifle | 500 | WIL | Firearm. Ignores Armor. | 4 rounds | 10c per 1 | 40% | Catalog (`ranged`) |
| Sling | 15 | WIL | Requires Weapon Specialty (Sling) | 2 rounds | - | 80% | Catalog (`ranged`) |
| Spear | 25 | WIL | May be used in melee. | - | - | 80% | Deduplicated (`spear`) |
| Throwing Dagger/Star | 50 | WIL | Improvised Weapon if used in melee. | - | - | 80% | Catalog (`ranged`) |
| Whip | 50 | WIL -10 | Choose to damage or entangle. Useless when adjacent. | - | - | 60% | Catalog (`ranged`) |
| Improvised (thrown) | - | WIL | Disadvantage [-] on Combat rolls. | - | - | ? | Excluded (rules mechanic) |

---

## 6. Ammunition & Custom Sentinel Items

| ID | Name | Category | Purchasable | Description / Notes |
| :--- | :--- | :---: | :---: | :--- |
| `arrows` | Arrows | `ammunition` | `false` | Ammunition for Bow (10c per 12). |
| `powder-shot` | Powder Shot | `ammunition` | `false` | Blackpowder ammunition for Rifle/Blunderbuss (10c per 1). |
| `custom-item` | Custom Item | `custom` | `false` | Generic container for bespoke rucksack or Guide-awarded items (`customName` required). |
```[cite: 1, 2, 3, 4, 5, 6, 7, 8]
