import type { ClassId, SkillBonus, SkillDefinition, SkillId, SkillRank } from '../types'
import { getClass } from './classes'

/** Roll bonus per rank (docs/SPEC.md §5). */
export const SKILL_BONUS_BY_RANK: Readonly<Record<SkillRank, SkillBonus>> = {
  common: 10,
  expert: 15,
  master: 20,
}

/** Suffixes marking skills that need a user-entered label (e.g. "Handaxe Specialty"). */
const CUSTOMIZABLE_SUFFIXES = ['Specialty', 'Mastery', 'Familiar'] as const

function isCustomizableId(id: SkillId): boolean {
  return CUSTOMIZABLE_SUFFIXES.some((suffix) => id.endsWith(` ${suffix}`))
}

function skill(
  id: SkillId,
  rank: SkillRank,
  prerequisites: readonly SkillId[],
  description: string,
): SkillDefinition {
  return {
    id,
    name: id,
    rank,
    bonus: SKILL_BONUS_BY_RANK[rank],
    prerequisites,
    isCustomizable: isCustomizableId(id),
    description,
  }
}

/**
 * The 56-skill sheet graph, in docs/SPEC.md §5 order (Common, Expert, Master).
 * Prerequisites use OR-logic. `Unnatural Ability` is deliberately excluded.
 */
const SKILL_LIST: readonly SkillDefinition[] = [
  // Common (+10), no prerequisites
  skill('Tinkering', 'common', [], 'Intuition and understanding of tools, mechanics, and their inner workings.'),
  skill('Art', 'common', [], 'Understanding creative activity and expressions.'),
  skill('Knowledge', 'common', [], 'Basic understanding of history, cultures, traditions, and religions.'),
  skill('Athletics', 'common', [], 'Coordination when attempting tasks requiring physical exertion and skill.'),
  skill('Foglore', 'common', [], 'Knowledge of traditional beliefs, customs, and stories about the Fog.'),
  skill('Boating', 'common', [], 'Rowing or sailing experience.'),
  skill('Riding', 'common', [], 'Controlling and steering mountable, weight-bearing creatures.'),
  skill('Animals', 'common', [], 'Knowledge of creatures both wild and domestic.'),
  skill('Basic Care', 'common', [], 'Formal training and/or experience in the care and treatment of wounds.'),
  skill('Foraging', 'common', [], 'Gathering food and provisions from outdoors.'),
  skill('Alchemy', 'common', [], 'Identification of physical substances and how they may interact.'),
  skill('Fighting', 'common', [], 'General experience and training with physical confrontations.'),
  skill('Archery', 'common', [], 'Using a bow to strike targets from a distance with accuracy and control.'),
  skill('Firearms', 'common', [], 'Training and/or experience using gunpowder-based Ranged Weapons.'),
  skill('Throwing', 'common', [], 'Hurling objects such as stones, knives, or spears with accuracy and force.'),
  skill('Hiding', 'common', [], "Concealing one's self while remaining stationary."),
  skill('Performance', 'common', [], 'The flair for public speaking, acting, and entertaining others.'),
  skill('Fishing', 'common', [], 'Experience and knowledge in the ability to catch fish from bodies of water.'),
  skill('Literacy', 'common', [], 'Ability to read the "common" language.'),
  skill('Perception', 'common', [], 'Ability to perceive something using the five senses.'),

  // Expert (+15)
  skill(
    'Trade Specialty',
    'expert',
    ['Tinkering'],
    'Expertise in a specific profession not requiring a forge, such as chandler, cooper, tailor, etc.',
  ),
  skill('Smithing', 'expert', ['Tinkering'], 'Treating, heating, hammering, and forging metals.'),
  skill(
    'Art Specialty',
    'expert',
    ['Art'],
    'Specific expertise in an art form such as painting, dance, sculpting, etc.',
  ),
  skill('Mysticism', 'expert', ['Knowledge'], 'Knowledge of what many consider unnatural or spiritually taboo.'),
  skill(
    'Athletic Specialty',
    'expert',
    ['Athletics'],
    'Expertise in a specific athletic task, such as climbing, swimming, gymnastics, etc.',
  ),
  skill(
    'Fog Vision',
    'expert',
    ['Foglore'],
    'Enhanced ability to see through the Fog, increasing the Range and clarity of what you see.',
  ),
  skill(
    'Piloting',
    'expert',
    ['Boating'],
    'Extensive knowledge of rivers, oceans, and how to use the vessels upon them.',
  ),
  skill('Trick Riding', 'expert', ['Riding'], 'Acrobatics while mounted atop a weight-bearing creature.'),
  skill(
    'Animal Specialty',
    'expert',
    ['Animals'],
    'Specific expertise in a species, such as wolves, sharks, owls, etc.',
  ),
  skill(
    'Anatomy',
    'expert',
    ['Basic Care'],
    'Knowledge of living organisms, their vital processes, and their construction.',
  ),
  skill('Botany', 'expert', ['Basic Care', 'Foraging'], 'Growing and identifying plant life.'),
  skill('Explosives', 'expert', ['Alchemy'], 'The creation and use of bombs, grenades, and other explosives.'),
  skill('Unarmed Combat', 'expert', ['Fighting'], 'Pugilism, kickboxing, grappling, etc.'),
  skill(
    'Navigation',
    'expert',
    [],
    "Accurately ascertaining one's position as well as planning and following a route.",
  ),
  skill(
    'Weapon Specialty',
    'expert',
    ['Fighting', 'Archery', 'Firearms', 'Throwing'],
    'Expertise in a specific Weapon type such as short swords, daggers, rifles, bows, etc.',
  ),
  skill(
    'Sleight of Hand',
    'expert',
    [],
    'Manual dexterity of performing illusions, palming objects, card tricks, etc.',
  ),
  skill('Sneaking', 'expert', ['Hiding'], 'Remaining outside the awareness of others while moving.'),
  skill(
    'Performance Specialty',
    'expert',
    ['Performance'],
    'Expertise in a specific type of performance, such as dance, theatre, specific instruments, etc.',
  ),
  skill(
    'Disguise',
    'expert',
    ['Performance'],
    "Concealing one's identity with the aid of costumes, makeup, and acting.",
  ),
  skill(
    'Language',
    'expert',
    ['Literacy'],
    'Ability to recognize foreign languages and crudely attempt to decipher them.',
  ),
  skill(
    'Understanding',
    'expert',
    ['Perception'],
    'Comprehending and predicting the mind and behavior of others.',
  ),
  skill('Tracking', 'expert', ['Perception'], 'Finding and following tracks, footprints, and trails.'),

  // Master (+20)
  skill(
    'Forge Specialty',
    'master',
    ['Smithing'],
    'Forging a specific Weapon type, such as short swords, shields, knives, rifles, etc.',
  ),
  skill('Fog Whispers', 'master', ['Fog Vision'], 'The Fog may commune with you in mysterious ways.'),
  skill('Lock Picking', 'master', [], 'Using lockpicks to open a lock without the original key.'),
  skill(
    'Command Specialty',
    'master',
    ['Piloting', 'Trick Riding'],
    'Guiding others with authority when they attempt what you have mastered.',
  ),
  skill('Animal Familiar', 'master', ['Animal Specialty'], 'A kinship with a specific single animal.'),
  skill(
    'Surgery',
    'master',
    ['Anatomy'],
    'Treating injuries, maladies, and deformities by cutting into the body.',
  ),
  skill(
    'Medicine',
    'master',
    ['Botany'],
    'Preparing compounds used for the treatment and prevention of disease.',
  ),
  skill('Cartography', 'master', ['Navigation'], 'Drawing, creating, and understanding maps.'),
  skill(
    'Weapon Mastery',
    'master',
    ['Weapon Specialty'],
    'Mastery of one specific Weapon with which one is personally and intimately familiar.',
  ),
  skill('Cooking', 'master', [], 'Preparing delicious meals from a range of ingredients.'),
  skill(
    'Pickpocketing',
    'master',
    ['Sleight of Hand', 'Sneaking'],
    "Procuring items from pockets without the owner's knowledge or consent.",
  ),
  skill('Persuasion', 'master', ['Disguise', 'Language'], 'Convincing others to do or believe something.'),
  skill(
    'Language Specialty',
    'master',
    ['Language'],
    'Fluency in a specific language, both written and spoken.',
  ),
  skill(
    'Hypervigilance',
    'master',
    ['Understanding', 'Tracking'],
    'Heightened state of awareness. Being surprised or ambushed is unlikely.',
  ),
]

/** Skill IDs in sheet order (Common, Expert, Master). */
export const SKILL_IDS: readonly SkillId[] = SKILL_LIST.map((s) => s.id)

/** All 56 skills keyed by ID (docs/SPEC.md §5). */
export const SKILLS: Readonly<Record<SkillId, SkillDefinition>> = Object.fromEntries(
  SKILL_LIST.map((s) => [s.id, s]),
) as Record<SkillId, SkillDefinition>

export function getSkill(skillId: SkillId): SkillDefinition {
  return SKILLS[skillId]
}

/** A class's starting skill package (docs/SPEC.md §2), derived from `CLASSES`. */
export interface ClassSkillPackage {
  fixedSkills: readonly SkillId[]
  /** Binary "choose one" groups: 0 (Stranger), 1 (Worker), or 2 (Philosopher, Hunter). */
  skillChoices: readonly (readonly [SkillId, SkillId])[]
  startingSkillPoints: number
}

export function classSkillPackage(classId: ClassId): ClassSkillPackage {
  const cls = getClass(classId)
  return {
    fixedSkills: cls.fixedSkills,
    skillChoices: cls.skillChoices.map((c) => {
      const [a, b] = c.options
      return [a, b] as const
    }),
    startingSkillPoints: cls.startingSkillPoints,
  }
}
