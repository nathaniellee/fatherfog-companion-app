/**
 * Death Table (docs/SPEC.md §6): the price Death asks for surviving a Death Save.
 * Display-only; nothing here is applied to the character automatically.
 *
 * Caps at 74 because Death Saves are roll-under Body Saves: max Body Save is
 * 55 (5d10 + 5 from Worker/Hunter) + Master skill (+20) = max target 75, so
 * 74 is the highest possible successful roll.
 */
import type { DeathTableEntry } from '../types'

/** Rows `0–74`, ascending and contiguous. */
export const DEATH_TABLE: readonly DeathTableEntry[] = [
  { min: 0, max: 0, price: "Rebirth", effect: "Somehow, you trick death. You regain all your HP and even all of your Hope. Death now hates you." },
  { min: 1, max: 2, price: "Scratch", effect: "Death only asks for the blood you already spilled." },
  { min: 3, max: 4, price: "Teeth", effect: "Lose 5d10 teeth. Note: More than 32 missing teeth means you die." },
  { min: 5, max: 6, price: "Face Scar", effect: "Your face is flayed open, leaving you with a thick scar for all to see." },
  { min: 7, max: 8, price: "Toes", effect: "Death takes 3 of your toes. Player's choice." },
  { min: 9, max: 10, price: "Your Reflection", effect: "Mirrors, water, or polished metal no longer show your image." },
  { min: 11, max: 11, price: "Cheat Death", effect: "You somehow cheat Death. Death is not happy and will remember you." },
  { min: 12, max: 13, price: "An Organ", effect: "Death holds a small organ dangling from his hand. You hope it wasn't vital. Note: 3 or more missing organs means you die." },
  { min: 14, max: 15, price: "Your Tears", effect: "You cannot cry, even in grief. Your emotions show in bizarre, more unsettling ways." },
  { min: 16, max: 17, price: "Fingers", effect: "Death plucks off 3 of your fingers (not thumbs). Player's choice." },
  { min: 18, max: 19, price: "Right Ear", effect: "Wearing spectacles becomes more difficult as does perceiving some aspects of sound." },
  { min: 20, max: 21, price: "Your Shadow", effect: "You no longer cast a shadow. Creatures of the Fog always know where you are." },
  { min: 22, max: 22, price: "Cheat Death", effect: "You somehow cheat Death. This greatly angers Death and he anticipates your next meeting." },
  { min: 23, max: 24, price: "Your Name", effect: "No one remembers your name but you; those who once knew it feel uneasy around you. Anyone who calls you by your name instantly loses 10 Hope and quickly forgets it once more." },
  { min: 25, max: 26, price: "Scalped", effect: "Your hair gets wholly removed with the meat that holds it. Hats and hoods are now your friend." },
  { min: 27, max: 28, price: "Nose", effect: "Death tears the nose from your face, dulling your sense of smell." },
  { min: 29, max: 30, price: "Flayed Flesh", effect: "Your flesh, save your face and scalp, becomes mutilated. Your nudity is now repulsive." },
  { min: 31, max: 32, price: "Your Patience", effect: "You are quicker to anger and more impulsive than you once were." },
  { min: 33, max: 33, price: "Cheat Death", effect: "You somehow cheat Death. This insult to Death will not be forgotten." },
  { min: 34, max: 35, price: "Left Foot", effect: "Your left foot is carried away by Death and your dance card is harder to fill." },
  { min: 36, max: 37, price: "Right Thumb", effect: "Your right hand can't help but feel your left hand mocking it." },
  { min: 38, max: 39, price: "Your Lies", effect: "When speaking, you can only tell the truth. Any attempt to persuade others with lies results in mouthing silent words." },
  { min: 40, max: 41, price: "An Eye", effect: "While a glass eyeball is expensive, avoiding pirate jokes may be priceless." },
  { min: 42, max: 43, price: "Your Face", effect: "Most of your face is torn from your skull. You may want to consider a mask from here forward. Note: You still have a nose." },
  { min: 44, max: 44, price: "Cheat Death", effect: "You leave Death's hands empty & clenched with frustration." },
  { min: 45, max: 46, price: "Your First Born", effect: "This deal with Death saves you from parental responsibilities, unless you spawn more children." },
  { min: 47, max: 48, price: "Wrecked Rectum", effect: "You can no longer control your bowels. You will forever reek with perpetually soiled undergarments. Note: Acquiring this ailment again means Death." },
  { min: 49, max: 50, price: "Your Dreams", effect: "You rarely dream and when you do they belong to someone else. Without them, you have no fevered dreams to rid yourself of Despair effects, Addictions, or other maladies." },
  { min: 51, max: 52, price: "Left Tibia", effect: "Beneath your left knee is gone. A peg for a leg is better than nothing." },
  { min: 53, max: 54, price: "Right Hand", effect: "Death shakes your hand. It is the last thing your right hand feels as it crumbles to dust." },
  { min: 55, max: 55, price: "Cheat Death", effect: "You somehow cheat Death. Death carves your name into his scythe." },
  { min: 56, max: 57, price: "Your Hope", effect: "Lose 5d10 Maximum Hope." },
  { min: 58, max: 59, price: "The Retches", effect: "You are forever nauseated. Whenever you eat, succeed a Body Save or lose 1 Body. Note: This Death's price can stack." },
  { min: 60, max: 61, price: "Your Breath", effect: "Your lungs never fully function again. Your constant wheeze is accompanied with daily blood coughs. Lose 1d10 Strength. Anytime you roll a 0 in any place (40, 09, 10, etc.) you cough loudly." },
  { min: 62, max: 63, price: "Right Arm", effect: "You're now a lefty." },
  { min: 64, max: 65, price: "Left Femur", effect: "Death takes your entire left leg up to your hip. You wonder what Death will do with it." },
  { min: 66, max: 66, price: "Cheat Death", effect: "You somehow cheat Death. Death silently declares you a sworn enemy." },
  { min: 67, max: 67, price: "Spinal Alignment", effect: "Your back is incorrect. Anytime you lose Hope, you lose an equal amount of Health and vice versa. Note: Acquiring this ailment again means Death." },
  { min: 68, max: 68, price: "Your Autonomy", effect: "Death will whisper commands only you can hear. You must obey. Note: Your Guide gives you Death's commands." },
  { min: 69, max: 69, price: "Your Tongue", effect: "Death takes your tongue to use as cat food. You can no longer speak intelligibly." },
  { min: 70, max: 70, price: "Tremors", effect: "Your body trembles evermore. All your rolls are at Disadvantage [-]." },
  { min: 71, max: 71, price: "Your Warmth", effect: "You feel cold to the touch. Fire offers no comfort. Note: This affects your Resting options." },
  { min: 72, max: 72, price: "Organ Failure", effect: "You never feel as healthy as before. Lose 1d10 Strength every morning." },
  { min: 73, max: 73, price: "Dimmed", effect: "The beating you took causes deficits. Reduce your Intellect to 10." },
  { min: 74, max: 74, price: "Spontaneous Explosion", effect: "You appear to be perfectly fine. However, after 10 seconds, you violently explode covering all around you in your crimson viscera." },
]

/** The row matching `roll`; rolls outside `0–74` clamp to the first or last row. */
export function lookupDeathTable(roll: number): DeathTableEntry {
  const last = DEATH_TABLE[DEATH_TABLE.length - 1]
  if (roll < DEATH_TABLE[0].min) return DEATH_TABLE[0]
  return DEATH_TABLE.find(({ max }) => roll <= max) ?? last
}
