# Fatherfog 0e — Domain & Application Specification

## 0. Character Creation Order of Operations
The creation wizard resolves these steps strictly in order:

1. **Stats & Saves**
2. **Class** (including a review of its Class Traits)
3. **Vitals** (Health & Hope)
4. **Equipment & Rucksack**
5. **Flavor, Coin & Legacy Artifacts**
6. **Skills**
7. **Personal Details** (Character Name & Pronouns)
8. **Summary**

- **Class before Vitals:** `maxHealth` is the final Strength *after* class modifiers (§1), so Vitals can only be shown once a class is chosen.
- **Order dependency:** Step 5 must resolve before Step 6. Coin Story `+5` Skill Points (`1`), Coin Story Common skills (`2–10`), and Legacy Artifact `31. Gran Gran's Grimoire` (`Cooking`) are applied before skill purchasing, so the Skill Point pool is accurate and granted skills cannot be bought a second time.

- **Personal Details (`src/domain/personalDetails.ts`):**
  - `name` — free text, **required**: the step cannot be confirmed while the trimmed name is empty. No name list or name randomizer.
  - `pronouns` — free text, **required**: the step cannot be confirmed while the trimmed value is empty, so players can enter custom pronouns. A **Randomize** button picks uniformly from the presets `HE / HIM`, `SHE / HER`, `THEY / THEM`, `HE / THEY`, `SHE / THEY`.
  - Both are trimmed when the step is confirmed and shown in the Summary.

### Summary & Review Step (Step 8)

The final step of the character creation wizard lets the player review their character and make final edits to **Name** and **Pronouns** before finalizing. All other fields are read-only.

#### Layout & Section Order
1. **Character Name & Pronouns** *(inline editable)*
   - Render **`Character Name`** and **`Pronouns`** as separate top-level section labels matching the visual hierarchy of `Stats`, `Saves`, `Vitals`, etc. (no `Name & Pronouns` wrapper heading).
   - Each value sits directly beneath its label in large, touch-friendly text using a stealth inline-editing component (no outlined text-box chrome at rest; tap/click directly to edit inline).
   - No preset selector or randomization controls for `Pronouns`.
   - Both fields remain required (non-empty after trim) to enable the `Create` button.
   - Typing updates the in-progress draft immediately, so `Create` is disabled while either field is blank. Enter or blur trims the value; a blank entry, or Escape, restores the value from before the edit. Nothing is written to `fatherfog_characters_v1` until `Create`.
2. **Stats** *(read-only)*
   - Rendered using the same circular badge styling as the Stats creation step.
3. **Saves** *(read-only)*
   - Rendered using the same circular badge styling as the Saves creation step.
4. **Class** *(read-only)*
   - Displays the selected class name and its traits only. Do not display raw stat/save modifier math.
5. **Vitals** *(read-only)*
   - Displays **Current Health**, **Max Health**, **Current Hope**, and **Max Hope** using the existing creation values.
6. **Skills** *(read-only)*
   - Comma-delimited list of all selected skills (including any skill granted by a Coin Story).
   - Plain text only: no descriptions, tooltips, or press-and-hold interactions.
7. **Equipment** *(read-only)*
   - Displays the rucksack and flavor/coin fields using the existing summary values.
   - For Coin, display **only the coin value**—do not display the Coin Story narrative text.

#### Omitted Fields
Do not surface the following on this screen for now:
- Skill Points
- Defense
- Legacy Artifact
- Character portrait/avatar

#### Footer Actions
- **Back**: Returns to the previous creation step without losing state.
- **Create** *(primary action)*: Validates that `name.trim().length > 0` and `pronouns.trim().length > 0`, trims both values, persists the character to `localStorage`, resets the creation wizard draft state, and navigates per §7. Disabled whenever `name.trim().length === 0` or `pronouns.trim().length === 0`.

---

## 1. Core Attributes & Derived State
- **Stats (3):** `strength`, `intellect`, `will` — each rolled `6d10` (`6–60` base) before class modifiers.
- **Saves (3):** `body`, `mind`, `spirit` — each rolled `5d10` (`5–50` base) before class modifiers.
- **Health:**
  - `maxHealth` = final `strength` (after class modifiers).
  - `currentHealth` initialized to `maxHealth`.
- **Hope:**
  - `maxHope` = `100` (modified by specific Coin Stories, Legacy Artifacts, or Despair results).
  - `currentHope` initialized to `maxHope`.
- **Defense:**
  - Integer initialized to `0`.
  - Automatically derived from equipped gear: `Leather` (`+1`), `Shield` (`+2`), `Chain` (`+3`), `Plate` (`+5`), `Staff` (`+1`), `Lion Cape` (`+5`), `Aegis Armor` (`+5`).
- **Consumables (First-Class Fields):**
  - `rations: number` (initialized to `0`; incremented by Rucksack grants and `Dried Meal` purchases; never listed as a generic row in `inventory`).
  - `waterskin: { owned: boolean; filled: boolean }` (updated when `Waterskin` is acquired or toggled on the sheet).
- **Coin:**
  - `coin: number` (can be negative, e.g., `-99` from Coin Story `99`).

---

## 2. Classes (4)
Each class applies stat/save modifiers, grants static and/or player-selected starting skills, grants a starting Skill Point pool, displays passive Class Traits, and maps to 3 eligible Rucksacks (`Exploration` is shared by all four classes, plus 2 unique rucksacks per class):

- **The Worker**
  - **Modifiers:** `Strength +10`, `Body +5`, `Mind +5`, `Spirit +5`
  - **Starting Skills:** `Tinkering` (fixed) + **Choose 1:** `Alchemy` OR `Boating`
  - **Starting Skill Points:** `10`
  - **Class Traits:**
    - *Tenacity:* When you roll a critical success, you gain 1 Skill Point.
  - **Eligible Rucksacks:** `Excavation`, `Exertion`, `Exploration`

- **The Philosopher**
  - **Modifiers:** `Intellect +10`, `Mind +5`
  - **Starting Skills:** `Literacy` (fixed) + **Choose 1:** `Basic Care` OR `Alchemy` + **Choose 1:** `Knowledge` OR `Perception`
  - **Starting Skill Points:** `7`
  - **Class Traits:**
    - *Rational:* When you roll a critical success, nearby party members gain 5 Hope.
    - *Loss of Reason:* When you roll a critical failure, nearby party members lose 5 Hope.
  - **Eligible Rucksacks:** `Examination`, `Experimentation`, `Exploration`

- **The Stranger**
  - **Modifiers:** `Intellect +5`, `Will +5`, `Mind +40`, `Body -10`, `Spirit -10`
  - **Starting Skills:** `Foglore` (fixed), `Fog Vision` (fixed)
  - **Starting Skill Points:** `5`
  - **Class Traits:**
    - *Odd Presence:* When non-Stranger party members touch you or wake up in your presence, they lose 2 Hope.
  - **Eligible Rucksacks:** `Extraction`, `Excommunication`, `Exploration`

- **The Hunter**
  - **Modifiers:** `Will +10`, `Body +5`, `Spirit +10`
  - **Starting Skills:** **Choose 1:** `Archery` OR `Firearms` + **Choose 1:** `Hiding` OR `Animals`
  - **Starting Skill Points:** `5`
  - **Class Traits:**
    - *Thrill of the Hunt:* When you roll a critical success on a Will check, increase your Will by 1.
    - *Falling Prey:* When you Despair, all nearby party members must succeed a Hope Save or Despair as well.
  - **Eligible Rucksacks:** `Extermination`, `Exhibition`, `Exploration`

---

## 3. Rucksacks & Equipment Catalog
- **9 Class-Mapped Rucksacks (3 per class):**
  - `Excavation`, `Exertion`, `Exploration`, `Examination`, `Experimentation`, `Extraction`, `Excommunication`, `Extermination`, `Exhibition`.
  - **Double-Duty Manifests:** Each Rucksack entry provides a `displayLabel` for selection cards AND a typed `grant` (discriminated union on `kind`):
    - `{ kind: 'item', catalogItemId: EquipmentId, quantity: number | { count: number; sides: number }, customName?: string }`
    - `{ kind: 'rations', grantRations: number | { count: number; sides: number } }` (e.g. *Exploration*'s `Rations (1d10)`)
    - `{ kind: 'waterskin', filled: boolean }`
  - `catalogItemId` is typed as the literal `EquipmentId` union derived from the catalog, so a manifest that references a missing or misspelled item fails to compile.
  - Dice quantities (`{ count, sides }`) are rolled at grant time with an injected `Rng`.
  - Examples of `customName` mappings onto canonical catalog items:
    - *Exertion:* `Great Weapon` → `customName: "Great Hammer"`
    - *Extermination:* `Hand Weapon` → `customName: "Short Sword"`, `Arrows` (`2d10`), `Leather` armor
    - *Exhibition:* `Hand Weapon` → `customName: "Rapier"`, `Powder Shot` (`1d10`)
    - *Experimentation:* `Tomes of Knowledge` (`3`) — standard narrative inventory item, no creation-time prompt.
- **Non-Shop Rucksack Items — `custom-item`:**
  - The catalog contains one generic entry, `custom-item` (`category: 'custom'`, `purchasable: false`), for items that exist in rucksacks but not in any shop table: `Rowboat`, `Jar of Fireflies`, `A Good Shovel`, `Face Scarf`, `Ammo Pouch`.
  - Manifests grant these as `{ kind: 'item', catalogItemId: 'custom-item', quantity: 1, customName: '<item name>' }`; `customName` is **required** whenever `catalogItemId` is `custom-item`, since it is the only name the item has.
  - `purchasable: false` items never appear in the shop and are never rolled against scarcity.
- **Rations & Ammunition:**
  - **Rations** are tracked exclusively via the character's first-class `rations` counter (§1), never as `inventory` rows. Rucksacks grant them with a `{ kind: 'rations', grantRations: n }` manifest entry, which increments `character.rations` by `n`.
  - Future shop purchases of `dried-meal` (`Dried Meal`) will likewise increment `character.rations` directly instead of adding an inventory row.
  - **Arrows** and **Powder Shot** are stackable ammunition catalog items (`stackable: true`). Granting or purchasing more adds to the `quantity` of the existing inventory row with the same `catalogItemId` rather than creating a new row.
- **Equipment Catalog (`src/domain/data/equipment.ts`):**
  - Covers the rulebook's General Equipment, Melee Weapons, Defensive Gear, and Ranged Weapons tables, plus the single `custom-item` entry.
  - **Deduplication:** Items printed in more than one rulebook table — `Prybar`, `Surgical Knife`, `Spear` — have exactly one canonical catalog ID each (e.g. `prybar`, `surgical-knife`, `spear`). Every manifest, shop listing, and inventory row references that one ID; per-table counts therefore sum to more than the catalog size.
  - Players can customize the display name (`customName`) of any weapon/gear item upon purchase or in inventory.
  - **Scarcity & Honor-System Shop:** Tiers: Plentiful (`98%`), Common (`80%`), Scarce (`60%`), Rare (`40%`), Very Rare (`20%`), Unheard of (`1%`). Purchasing rolls `d100` against `availabilityPercent`. If unavailable, display the failed roll alongside a **"Purchase Anyway (Guide Override)"** button.

---

## 4. Flavor, Coin & Legacy Artifact Tables (0-Indexed: `0–9` / `0–99`)
- **Cloak Color (`d10`, `0–9`):** Player may **Roll d10** or manually choose any of the 10 colors (`Black`, `Red`, `Orange`, `Yellow`, `Green`, `Blue`, `Purple`, `Grey`, `White`, `Brown`).
  - **UI:** Like Brooch, Trinket, and Coin Story, the field shows a `Cloak` header over a value box (`--` until set, then the color name with no roll number) beside a **Roll** button. Unlike them, the value box is a button: tapping it opens a `Cloak` dialog with a radio list of the 10 colors (current color pre-selected). Picking a color applies it and closes the dialog; **Close** dismisses it unchanged. Roll stays available after a cloak is set.
  - Brooch, Trinket, and Coin Story value boxes are display-only; their Roll button disappears once rolled (Roll-Once Rule).
- **Roll-Once Rule:** Brooches, Trinkets, Coin Stories, and Legacy Artifacts are rolled **once** during creation. There is no re-roll, and a Legacy Artifact cannot be removed and rolled again; the character keeps whatever is first rolled. (Cloak Color may still be changed, since it can be chosen by hand.) A later edit tool may change these results, subject to the idempotent cleanup below.
- **Brooches (`d100`, `0–99` — STRICTLY ROLL-ONLY):** Player must **Roll d100**; no manual selection allowed.
- **Trinkets (`d100`, `0–99` — STRICTLY ROLL-ONLY):** Player must **Roll d100**; no manual selection allowed.
- **Coin Stories (`d100`, `0–99` — STRICTLY ROLL-ONLY):**
  - No manual selection allowed. Every row sets starting `coin` to its `Coin` column (e.g. `0` → `100`, `69` → `99`, `99` → `-99`).
  - Mechanical side effects:
    - `1` (`1c`): `+5` Skill Points.
    - `2–10`: Grants a specific Common skill (`Hiding`, `Literacy`, `Alchemy`, `Fishing`, `Animals`, `Performance`, `Fighting`, `Art`, `Tinkering`) with source `'coinStory'`.
    - `69` (`99c`): `-5` `maxHope` (sets `maxHope` and `currentHope` to `95`).
    - `99` (`-99c`): Sets starting `coin` to `-99`.
  - **Duplicate Skill Credit (`2–10`):** If the class already grants the rolled skill natively (fixed or chosen, e.g. `Tinkering` on The Worker or `Literacy` on The Philosopher), keep the rolled Coin Story and award **`+5` Skill Points** as credit (the flat cost of one skill) instead of the skill. If the skill was *purchased*, the purchase is replaced by the `'coinStory'` grant (refunding its 5 points). The Coin Story is never re-rolled.
  - **Idempotent Change Handling:** Re-rolls are not offered during creation, but any change to a Coin Story or Legacy Artifact (e.g. a future edit tool) first reverts everything the previous result granted: any `'coinStory'` / `'legacyArtifact'` skill, bonus Skill Points (`+5` from `1` or from a Duplicate Skill Credit), `maxHope` override, and starting `coin` override. Only then is the new result applied. Applying the same result twice leaves the character identical to applying it once. If the new Skill Point total no longer covers the purchased skills, the most recent purchases are refunded until it does.
  - **Idempotent Class Handling:** Switching classes (or class skill choices) after rolling a Coin Story `2–10` reconciles the overlap:
    - If the new class grants that skill natively, the `'coinStory'` skill entry is removed and the `+5` Skill Points credit is granted.
    - If the new class does *not* grant that skill, the `+5` credit is revoked and the skill is granted with source `'coinStory'`.
- **Legacy Artifacts (`d100`, `0–99` — Opt-In & Secret):**
  - Not rolled automatically for every character; surfaced via an opt-in **"Eligible for Starting Legacy Artifact (First Character / Guide Grant)"** action.
  - Masked behind a **"Tap to Reveal (Secret)"** toggle on the sheet to prevent table shoulder-surfing, and flagged `isSecret: true` for future communal views.
  - Rolled once with `d100` (`0–99`); not re-rollable or removable during creation (see the Roll-Once Rule).
  - Only the four hooks below are applied mechanically. Other artifacts whose effects happen during play (e.g. `18. Sage Tick`, `37. Shimmering Boots`, `63. Mirror Shard Spectacles`) keep those effects as descriptive text only.
  - Mechanical hooks: `31. Gran Gran's Grimoire` grants `Cooking` (source `'legacyArtifact'`, locked in the Skills step); `40. Lion Cape` (`+5 Defense`); `55. The Dangling Shortsword of Damocles` (`-10 maxHope`); `84. Aegis Armor` (`+5 Defense`).

---

## 5. Skills & Prerequisite Graph (56 Skills)
- **Ranks & Target Bonuses:** `common` (`+10`), `expert` (`+15`), `master` (`+20`).
- **Cost:** Flat **`5` Skill Points** per purchase across all ranks.
- **Authoritative Sheet Graph (`src/domain/data/skills.ts`):**
  - **Common (`+10`, `prerequisites: []`) — 20 skills:**
    - `Tinkering` — Intuition and understanding of tools, mechanics, and their inner workings.
    - `Art` — Understanding creative activity and expressions.
    - `Knowledge` — Basic understanding of history, cultures, traditions, and religions.
    - `Athletics` — Coordination when attempting tasks requiring physical exertion and skill.
    - `Foglore` — Knowledge of traditional beliefs, customs, and stories about the Fog.
    - `Boating` — Rowing or sailing experience.
    - `Riding` — Controlling and steering mountable, weight-bearing creatures.
    - `Animals` — Knowledge of creatures both wild and domestic.
    - `Basic Care` *(Common +10 per sheet)* — Formal training and/or experience in the care and treatment of wounds.
    - `Foraging` — Gathering food and provisions from outdoors.
    - `Alchemy` — Identification of physical substances and how they may interact.
    - `Fighting` — General experience and training with physical confrontations.
    - `Archery` — Using a bow to strike targets from a distance with accuracy and control.
    - `Firearms` — Training and/or experience using gunpowder-based Ranged Weapons.
    - `Throwing` — Hurling objects such as stones, knives, or spears with accuracy and force.
    - `Hiding` — Concealing one's self while remaining stationary.
    - `Performance` — The flair for public speaking, acting, and entertaining others.
    - `Fishing` — Experience and knowledge in the ability to catch fish from bodies of water.
    - `Literacy` — Ability to read the "common" language.
    - `Perception` — Ability to perceive something using the five senses.
  - **Expert (`+15`, OR-logic prerequisites) — 22 skills:**
    - `Trade Specialty` *(custom)* ← `Tinkering` — Expertise in a specific profession not requiring a forge, such as chandler, cooper, tailor, etc.
    - `Smithing` ← `Tinkering` — Treating, heating, hammering, and forging metals.
    - `Art Specialty` *(custom)* ← `Art` — Specific expertise in an art form such as painting, dance, sculpting, etc.
    - `Mysticism` ← `Knowledge` — Knowledge of what many consider unnatural or spiritually taboo.
    - `Athletic Specialty` *(custom)* ← `Athletics` — Expertise in a specific athletic task, such as climbing, swimming, gymnastics, etc.
    - `Fog Vision` ← `Foglore` — Enhanced ability to see through the Fog, increasing the Range and clarity of what you see.
    - `Piloting` ← `Boating` — Extensive knowledge of rivers, oceans, and how to use the vessels upon them.
    - `Trick Riding` ← `Riding` — Acrobatics while mounted atop a weight-bearing creature.
    - `Animal Specialty` *(custom)* ← `Animals` — Specific expertise in a species, such as wolves, sharks, owls, etc.
    - `Anatomy` ← `Basic Care` — Knowledge of living organisms, their vital processes, and their construction.
    - `Botany` ← `Basic Care` **OR** `Foraging` — Growing and identifying plant life.
    - `Explosives` ← `Alchemy` — The creation and use of bombs, grenades, and other explosives.
    - `Unarmed Combat` ← `Fighting` — Pugilism, kickboxing, grappling, etc.
    - `Navigation` ← `[]` *(no prerequisite)* — Accurately ascertaining one's position as well as planning and following a route.
    - `Weapon Specialty` *(custom)* ← `Fighting` **OR** `Archery` **OR** `Firearms` **OR** `Throwing` — Expertise in a specific Weapon type such as short swords, daggers, rifles, bows, etc.
    - `Sleight of Hand` ← `[]` *(no prerequisite)* — Manual dexterity of performing illusions, palming objects, card tricks, etc.
    - `Sneaking` ← `Hiding` — Remaining outside the awareness of others while moving.
    - `Performance Specialty` *(custom)* ← `Performance` — Expertise in a specific type of performance, such as dance, theatre, specific instruments, etc.
    - `Disguise` ← `Performance` — Concealing one's identity with the aid of costumes, makeup, and acting.
    - `Language` ← `Literacy` — Ability to recognize foreign languages and crudely attempt to decipher them.
    - `Understanding` ← `Perception` — Comprehending and predicting the mind and behavior of others.
    - `Tracking` ← `Perception` — Finding and following tracks, footprints, and trails.
  - **Master (`+20`, OR-logic prerequisites) — 14 skills:**
    - `Forge Specialty` *(custom)* ← `Smithing` — Forging a specific Weapon type, such as short swords, shields, knives, rifles, etc.
    - `Fog Whispers` ← `Fog Vision` — The Fog may commune with you in mysterious ways.
    - `Lock Picking` ← `[]` *(no prerequisite)* — Using lockpicks to open a lock without the original key.
    - `Command Specialty` *(custom)* ← `Piloting` **OR** `Trick Riding` — Guiding others with authority when they attempt what you have mastered.
    - `Animal Familiar` *(custom)* ← `Animal Specialty` — A kinship with a specific single animal.
    - `Surgery` ← `Anatomy` — Treating injuries, maladies, and deformities by cutting into the body.
    - `Medicine` ← `Botany` — Preparing compounds used for the treatment and prevention of disease.
    - `Cartography` ← `Navigation` — Drawing, creating, and understanding maps.
    - `Weapon Mastery` *(custom)* ← `Weapon Specialty` — Mastery of one specific Weapon with which one is personally and intimately familiar.
    - `Cooking` ← `[]` *(no prerequisite)* — Preparing delicious meals from a range of ingredients.
    - `Pickpocketing` ← `Sleight of Hand` **OR** `Sneaking` — Procuring items from pockets without the owner's knowledge or consent.
    - `Persuasion` ← `Disguise` **OR** `Language` — Convincing others to do or believe something.
    - `Language Specialty` *(custom)* ← `Language` — Fluency in a specific language, both written and spoken.
    - `Hypervigilance` ← `Understanding` **OR** `Tracking` — Heightened state of awareness. Being surprised or ambushed is unlikely.
- **Customizable Skills:** Skills ending in `Specialty`, `Mastery`, or `Familiar` require a user-entered string (e.g., `"Handaxe"` → `"Handaxe Specialty"` / `"Handaxe Mastery"`, `"Squirrel"` → `"Squirrel Familiar"`). Characters may acquire the same customizable skill multiple times with distinct custom labels.
- **Excluded:** `Unnatural Ability` is omitted from the deterministic skill tree (tracked via freeform character notes).

---

## 6. Roll View: Stat Checks, Saves & Death Saves
- **Layout:** A **Results** panel at the top of the view, three primary controls below it (`Stat` | `Save` | `Death`), and a low-emphasis `Character: <Name>` text button underneath the controls (styled like the roll dialogs' `Back`), showing the **active character's name** and opening that character's detail view (§7). Each control opens its own dialog.
- **Empty State (no character created or selected):** Show an initial splash screen (in the style of the Mothership Companion App) that funnels the user to character creation instead of the Results panel and controls.
- **Resolution (all rolls, `d100` read as `00–99`):**
  - **Success:** `roll < targetNumber` (`00` always succeeds); **Failure:** `roll >= targetNumber` (`99` always fails).
  - **Critical:** the tens and ones digits match (`00`, `11`, … `99`); a critical on a success is a Critical Success, on a failure a Critical Failure.
  - **Advantage [+]:** roll `2d100`, take the lowest. **Disadvantage [-]:** roll `2d100`, take the highest.
- **Stat Dialog:**
  - Read-only Stats (`Strength` / `Intellect` / `Will`) rendered in the existing circular badge motif; single-select, exactly one Stat required, `Strength` selected by default.
  - Optional single-select **Owned Skill**, reusing the compact skill pill/chip component from the Character Detail View (§7) displaying each skill's name and bonus (`+10` / `+15` / `+20`). Selecting a chip adds its bonus to the target number (does not open the Skill Detail Dialog).
  - Optional, mutually exclusive **Advantage** / **Disadvantage**, labeled without the rulebook's `[+]` / `[-]` notation (neither selected by default).
  - Footer controls: `Roll` and `Back`.
- **Save Dialog:**
  - Mirrors the Stat dialog, replacing Stats with read-only Saves (`Body` / `Mind` / `Spirit`) plus **current Hope** (for Hope Saves) as a **single-select** group of circular badges (`Body` selected by default). Tighten horizontal whitespace so all four badges fit on a single row where viewport width allows; on narrow mobile viewports where four badges cannot fit comfortably, display `Body`, `Mind`, and `Spirit` on the first row with `Hope` centered on its own row beneath them.
  - Optional single-select **Owned Skill**, reusing the compact skill pill/chip component from the Character Detail View (§7) displaying each skill's name and bonus (`+10` / `+15` / `+20`). Selecting a chip adds its bonus to the target number (does not open the Skill Detail Dialog). Skills and Advantage/Disadvantage remain available for all Saves (including Hope Saves) for now, pending a clearer ruling from Alan.
  - **On Failed Hope Save:**
    - Do **not** show the standard failed-roll Hope-loss subtext (`Lose 1 Hope, or <ones digit> Bit of Hope`).
    - Display a note that the character regains Hope up to the rolled number (capped at `maxHope`), using the format: `Gain <roll> Hope up to your Maximum Hope.` (e.g., `Gain 72 Hope up to your Maximum Hope.`).
    - Cross-reference the rolled number (`roll`) against the **Despair Table** (`src/domain/data/despairTable.ts`, referencing `docs/rulebook-despair.md`, `0–99` ascending) and display **only the matching result name** on a separate line, leading with `Despair result: ` for clarity (e.g., `Despair result: False Literacy`).
    - Despair Table entries are display-only: do **not** render the result description, automatically mutate Hope/Maximum Hope, or auto-roll any secondary dice mentioned in `docs/rulebook-despair.md`.
- **Death Dialog:**
  - A bespoke control that is mechanically a **Body Save** (target number = `character.saves.body` + optional skill bonus).
  - Mirrors the Save dialog's optional single-select **Owned Skill**, reusing the compact skill pill/chip component from the Character Detail View (§7) displaying each skill's name and bonus (`+10` / `+15` / `+20`). Selecting a chip adds its bonus to the target number (does not open the Skill Detail Dialog). Also mirrors the mutually exclusive **Advantage** / **Disadvantage** controls (pending any future clarification from Alan).
  - **On Failure:** Surface a **Dead** result. Do not force any change to the character (no locking, wiping, or editing the sheet).
  - **On Success:**
    - Display a note that the character gains Health up to the rolled number (capped at `maxHealth`), without automatically mutating the character sheet.
    - Cross-reference the rolled number (`roll`) against the **Death Table** (`src/domain/data/deathTable.ts`, `0–74`, ascending ranges from `0` *Rebirth* to `74` *Spontaneous Explosion*) and display the matching **Death's Price** title and **Effect** text.
    - Death Table entries are display-only: do not automatically apply stat/Hope/Health changes or auto-roll secondary dice mentioned in the effect text (e.g., `1d10` or `5d10`).
    - If a roll ever exceeds `74`, clamp the lookup to row `74` (*Spontaneous Explosion*).
- **Results Display:**
  - Shows the rolled number, Success/Failure, and a Critical indicator when the tens and ones digits match.
  - On a failed roll (excluding **Hope Saves** and **Death Saves**), shows Hope-loss subtext: the standard loss of `1` Hope, **or** the optional "Bit of Hope" rule (lose Hope equal to the roll's ones digit).
  - Hope is **never** updated automatically on the character sheet; the player applies any loss or gain themselves.

---

## 7. App Shell, Persistence & Character Roster

### Global Navigation & App Shell
- **Persistent Shell:** Add a top-level navigation container (e.g., MUI `AppBar` or `BottomNavigation` depending on viewport) visible across primary routes.
- **Routes / Views:**
  - **Character** *(default route on app load)*: The app loads on the saved Characters listing view. Activating the navigation item opens the active character's **Character Detail View**, or the Characters listing view when there is no active character. The item is indicated as active on the listing, creation and detail views alike.
  - **Roll**: Navigation item routing to the Roll view (§6). Disabled while there are no saved characters; enabled once at least one exists.
- **Navigation Behavior:** Active route is visually indicated; navigating away from an in-progress character creation flow does not silently corrupt saved characters in `localStorage`.

### Persistence (`localStorage`)
- **Scope:** Client-side, device-local storage only for this iteration (no backend/auth).
- **Storage Keys:**
  - `fatherfog_characters_v1`: Array of saved character records.
  - `fatherfog_character_draft_v1`: In-progress creation wizard draft state (separate key so draft updates or corruption cannot affect saved characters).
  - `fatherfog_active_character_id_v1`: `id` of the active character's saved record, stored as a plain string (not JSON).
- **Saved Record Structure:** Each saved entry wraps the created character data with minimal metadata:
  - `id`: Unique string identifier (e.g., `crypto.randomUUID()`).
  - `createdAt`: ISO 8601 timestamp string.
  - `updatedAt`: ISO 8601 timestamp string (initialized to the same timestamp as `createdAt` when a character is first created, and updated on subsequent edits).
  - `character`: The domain character object produced by the creation workflow (§0–§5).
- **Save Action:** Activating **Create** at the end of the creation workflow (Step 8, §0) validates required fields (trimmed non-empty Name and Pronouns), trims both values, persists the new character to `localStorage`, makes it the active character, clears the in-progress draft state, and navigates to the **Characters listing view** with the newly saved character displayed in the table.
- **Draft Persistence:** Changes made during the creation wizard are persisted to `fatherfog_character_draft_v1` so the draft survives page refreshes and app restarts. The draft key is cleared when the user commits the character via **Create** or explicitly chooses **Restart** from the Characters listing view.
- **Active Character:** The character the Roll view (§6) rolls for and the **Character** navigation item opens. Activating a row in the Characters listing view stores that character's `id` as the active ID, as does completing creation via **Create** (overriding any previously active character). It resolves as follows:
  1. No saved characters: no active character (`null`).
  2. The stored ID matches a saved character: that character.
  3. Otherwise (missing or stale ID): the most recently modified character (`updatedAt` descending).
- **Resilience:** Gracefully handle missing keys, empty arrays, or malformed JSON in `localStorage` by falling back to an empty list (for saved characters) or no draft (for the creation wizard) rather than crashing.

### Characters Listing View (Landing Page)
- **Header & Primary Action:** Displays a page heading and a prominent **Create Character** button that launches the creation workflow (§0). If an uncommitted in-progress character draft exists in `localStorage` (`fatherfog_character_draft_v1`), prompt the user with a choice to **Continue** the existing draft or **Restart** the creation process from scratch.
- **Empty State:** When no characters are saved in `localStorage`, display a concise empty state prompting the user to create their first character.
- **Table View:** Render saved characters sorted in reverse chronological order of modification (`updatedAt` descending) in a clean MUI `Table` displaying:
  - **Name**
  - **Class**
  - **Actions** column containing visually **disabled** MUI `IconButton` controls (with appropriate `aria-label`s) for:
    - **Export** (`FileDownloadIcon`)
    - **Copy** (`ContentCopyIcon`)
    - **Delete** (`DeleteOutlineIcon`)
- **Interaction & Event Isolation:**
  - Activating a table row (click, or `Enter`/`Space` for keyboard accessibility) opens that character's **Character Detail View** and makes it the active character.
  - The **Actions** cell (and its disabled icon buttons) must stop event propagation (`e.stopPropagation()`) so clicking or tapping in that area never triggers row navigation.

### Character Detail View (Editable)
- **Purpose & Layout:** The character sheet the player uses at the table. It is separate from the creation workflow's Summary screen (Step 8, §0), which reviews a draft before creation; the two layouts may diverge. `Character Name` and `Pronouns` share the first card, which has no title. Each remaining section is its own card, titled with the section name, in this order: `Vitals`, `Stats`, `Saves`, `Class`, `Skills`, `Equipment`. `Vitals` comes first because players need it most during play.
- **Navigation:** Replace the creation workflow's `Back` / `Create` buttons with a navigation control returning to the Characters listing view.
- **Missing Record Handling:** If a user navigates directly to a character ID that does not exist in `localStorage`, show a clean "Character not found" state with a link back to the Characters listing view.
- **In-Place Editing (Phase 1 — Numeric Fields):**
  - Users can edit the following numeric values directly on the saved character:
    - **Vitals:** `currentHealth`, `maxHealth`, `currentHope`, `maxHope`
      - Rendered as touch-friendly pill fields (`Health`: `currentHealth / maxHealth`, `Hope`: `currentHope / maxHope`) fitting side-by-side on a single horizontal row, including on narrow mobile viewports.
  - **Persistence:** Valid edits persist immediately to `localStorage` (`fatherfog_characters_v1`) and update the record's `updatedAt` ISO timestamp (re-sorting the Characters listing view accordingly).
  - **Bounds & Validation:**
    - Values must be integers; reject or ignore non-integer / empty submissions without corrupting saved state.
    - Minimum value for all numeric fields is `0`.
    - **Health Coupling:**
      - `currentHealth` is clamped to `[0, maxHealth]`.
      - Editing `maxHealth` directly clamps `currentHealth` down if `currentHealth > maxHealth`.
    - **Hope Coupling:**
      - `currentHope` is clamped to `[0, maxHope]`.
      - Editing `maxHope` directly clamps `currentHope` down if `currentHope > maxHope`.
- **Identity Layout (Phase 2 — Name & Pronouns):**
  - Omit the `Character Details` page heading and helper subtitle so the view opens directly with the character sheet content.
  - Remove the `Name & Pronouns` section heading.
  - Render Character Name and Pronouns as separate field labels within the untitled first card, with each read-only value directly beneath its label (full width, compact value text sized proportionally to the card).
- **Skills Display & Detail Dialog (Phase 3 — Character Detail View Only):**
  - Replace the comma-delimited plain-text skills list with interactive **skill pills**, one per owned skill (including skills granted by Coin Stories or Legacy Artifacts, and custom-named skills such as `"Handaxe Specialty"`).
  - Each pill uses compact height and vertical padding and displays the skill's display name and its rank target modifier (e.g., Athletics +10, Sneaking +15, Cooking +20), using the existing rank bonuses (common: +10, expert: +15, master: +20).
  - Activating a pill (click, tap, or keyboard `Enter`/`Space`) opens a **Skill Detail Dialog** containing:
    - **Skill Name**
    - **Skill Rank** (e.g., `Common Skill`, `Expert Skill`, `Master Skill`)
    - **Description** (from `src/domain/data/skills.ts`)
    - **Back** control to dismiss the dialog.
  - The dialog is **read-only**: do **not** include a remove/delete skill action.
  - The creation workflow's **Summary & Review** screen (Step 8, §0) remains unchanged: plain-text, comma-delimited skill names with no modifiers, pills, tooltips, or dialog interactions.
- **Equipment Display & Detail Dialog (Character Detail View Only):**
  - Equipment entries (`Coin`, `Rations`, inventory items from the selected rucksack, `Cloak`, `Brooch`, and `Trinket`) are presented as interactive items that, when activated (click, tap, or keyboard `Enter`/`Space`), open a detail dialog. (`Waterskin` is omitted from the chip list for now.)
  - **Chip Ordering:** `Coin` appears first, followed immediately by `Rations`, then all items in `character.inventory` sorted alphabetically by their resolved display name, with `Cloak`, `Brooch`, and `Trinket` always appearing last.
  - **Chip Display Name & Quantity Wording:**
    - For `Coin` and `Rations`, use the singular word when the quantity is `1` or `-1` (`1 Coin`, `-1 Coin`, `1 Ration`) and the plural otherwise, including `0` (`0 Coins`, `5 Rations`).
    - For `character.inventory` items, use `customName` when present (including all `custom-item` entries); otherwise use the catalog item's `name` from `src/domain/data/equipment.ts`. Do not surface the underlying catalog name when `customName` is set.
    - For `character.inventory` items with a quantity greater than `1`, append ` x<quantity>` to the chip label (e.g., `Quill x3`). Items with a quantity of `1` display only the item name.
  - **Generic `Equipment Details` Dialog:**
    - Used for standard `character.inventory` items (and temporarily for `Rations`), rather than creating item-specific dialogs.
    - **Title:** `Equipment Details`.
    - **Content:**
      - **Name:** The item's resolved display name (`customName` if present, otherwise the catalog `name` from `src/domain/data/equipment.ts`).
      - **Description:** The item's description from `src/domain/data/equipment.ts`. For `custom-item` entries (or any item with an empty/missing description), keep the **Description** section visible and display `--`.
      - **Quantity:** An editable numeric badge field defaulting to `1`. Valid integer edits persist immediately to `localStorage` (`fatherfog_characters_v1`) and update the record's `updatedAt` timestamp. Setting the quantity of an inventory item to `0` removes the item from `character.inventory` (and removes its chip from the list). `Coin`, `Rations`, `Cloak`, `Brooch`, and `Trinket` are never removed.
    - **Footer:** Includes a **Back** control matching the other equipment dialogs that dismisses the dialog.
    - **Rations Mapping (Temporary):** Activating the `Rations` chip opens this generic `Equipment Details` dialog backed by the character's first-class `rations` counter (§1), using the `Dried Meal` description from `docs/rulebook-equipment.md` until equipment name and description mappings are formalized.
  - **Flavor Detail Dialog (`Cloak`, `Brooch`, `Trinket`):**
    - **Title:** The entry's category label (e.g., `Cloak`, `Brooch`, `Trinket`).
    - **Content:** Displays the entry's value (e.g., `Red`, `Dice (Snake Eyes)`, `Desiccated Figure`) as an interactive control.
    - **Selecting & Updating Values:** Activating the current value presents the full list of possible values for that category (from §4). Selecting a value immediately replaces the character's current selection, persists the change to `localStorage` (`fatherfog_characters_v1`), and updates the record's `updatedAt` timestamp.
    - **Footer:** Includes a **Back** control that dismisses the dialog.
    - Note: This applies to editing on the Character Detail View only; character creation still follows the **Roll-Once Rule** (§4) for Brooches and Trinkets.
  - **Adjusting Coin:**
    - Coin is displayed with its current quantity (e.g., `123 Coins`) and opens a **Coin** detail dialog when activated.
    - The dialog displays the current `coin` value (read-only) alongside a delta adjustment control that lets the user enter a numeric amount (default `0`) and decrement (`-`) or increment (`+`) the current balance by that amount.
    - Each adjustment persists immediately to `localStorage` (`fatherfog_characters_v1`) and updates the record's `updatedAt` timestamp. Negative balances are allowed per §1.
  - The creation workflow's **Summary & Review** screen (Step 8, §0) remains unchanged: rucksack and flavor/coin fields remain plain read-only summary text.
- **Read-Only Remainder:** Character Name, Pronouns, Stats, Saves, Class, and Skills (viewable via pill dialog; no adding or removing yet) remain read-only until later phases.
