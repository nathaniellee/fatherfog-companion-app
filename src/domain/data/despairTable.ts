/**
 * Despair Table (docs/SPEC.md §6): what befalls a character who fails a Hope Save.
 * Transcribed from docs/rulebook-despair.md, names only.
 * Display-only; nothing here is applied to the character automatically.
 */
import type { DespairTableEntry } from '../types'

/** Rows `0–99`, ascending and contiguous. */
export const DESPAIR_TABLE: readonly DespairTableEntry[] = [
  { min: 0, max: 0, name: "The Fog Within" },
  { min: 1, max: 2, name: "A Heart Without Hope" },
  { min: 3, max: 4, name: "I Give Up" },
  { min: 5, max: 6, name: "Fog Mind" },
  { min: 7, max: 17, name: "This Isn't Me" },
  { min: 18, max: 19, name: "Spontaneous Embrace" },
  { min: 20, max: 21, name: "Everlasting Luck" },
  { min: 22, max: 22, name: "Two Wrongs" },
  { min: 23, max: 24, name: "Prophet of Doom" },
  { min: 25, max: 26, name: "Venomous Friend" },
  { min: 27, max: 28, name: "Anything But That" },
  { min: 29, max: 30, name: "Obsession" },
  { min: 31, max: 32, name: "False Hope" },
  { min: 33, max: 33, name: "Fog Fear" },
  { min: 34, max: 35, name: "The Rot" },
  { min: 36, max: 37, name: "True Wizard" },
  { min: 38, max: 39, name: "Cacamancer" },
  { min: 40, max: 41, name: "Fog Worms" },
  { min: 42, max: 43, name: "Only Violence Makes Sense" },
  { min: 44, max: 44, name: "Gluttony" },
  { min: 45, max: 46, name: "Bleeding Heart" },
  { min: 47, max: 48, name: "Fog Tongue" },
  { min: 49, max: 50, name: "Petrified" },
  { min: 51, max: 52, name: "Only Danger Makes Sense" },
  { min: 53, max: 54, name: "Fire is Our Only Hope" },
  { min: 55, max: 55, name: "Scapegoater" },
  { min: 56, max: 57, name: "Corrupted" },
  { min: 58, max: 59, name: "They Look Like Us" },
  { min: 60, max: 61, name: "Terrified" },
  { min: 62, max: 63, name: "Afraid" },
  { min: 64, max: 65, name: "The Unnaming" },
  { min: 66, max: 66, name: "Torch Lighter" },
  { min: 67, max: 68, name: "Flaming Breeches" },
  { min: 69, max: 70, name: "Cowardice" },
  { min: 71, max: 72, name: "False Literacy" },
  { min: 73, max: 74, name: "Independence" },
  { min: 75, max: 76, name: "The Visitor" },
  { min: 77, max: 77, name: "They're All Strangers" },
  { min: 78, max: 79, name: "Wandering Misplacement" },
  { min: 80, max: 81, name: "Dark Humor" },
  { min: 82, max: 83, name: "Overt Despair" },
  { min: 84, max: 85, name: "Contagious Despair" },
  { min: 86, max: 87, name: "Despair" },
  { min: 88, max: 88, name: "Wicked Despair" },
  { min: 89, max: 90, name: "Clutching Ritual" },
  { min: 91, max: 92, name: "Inspired" },
  { min: 93, max: 94, name: "Resilient" },
  { min: 95, max: 96, name: "Rally" },
  { min: 97, max: 98, name: "Triumph" },
  { min: 99, max: 99, name: "Overwhelming Despair" },
]

/** The row matching `roll`; rolls outside `0–99` clamp to the first or last row. */
export function lookupDespairResult(roll: number): DespairTableEntry {
  const last = DESPAIR_TABLE[DESPAIR_TABLE.length - 1]
  if (roll < DESPAIR_TABLE[0].min) return DESPAIR_TABLE[0]
  return DESPAIR_TABLE.find(({ max }) => roll <= max) ?? last
}
