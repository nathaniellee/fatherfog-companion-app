import type { ClassDefinition, ClassId, SaveKey, StatKey } from '../types'

export type ClassModifierEntry =
  | { kind: 'stat'; key: StatKey; value: number }
  | { kind: 'save'; key: SaveKey; value: number }

const STAT_ORDER: readonly StatKey[] = ['strength', 'intellect', 'will']
const SAVE_ORDER: readonly SaveKey[] = ['body', 'mind', 'spirit']

/** Non-zero modifiers in sheet order (stats, then saves) for display. */
export function classModifierEntries(cls: ClassDefinition): ClassModifierEntry[] {
  const stats = STAT_ORDER.flatMap((key): ClassModifierEntry[] => {
    const value = cls.statModifiers[key] ?? 0
    return value === 0 ? [] : [{ kind: 'stat', key, value }]
  })
  const saves = SAVE_ORDER.flatMap((key): ClassModifierEntry[] => {
    const value = cls.saveModifiers[key] ?? 0
    return value === 0 ? [] : [{ kind: 'save', key, value }]
  })
  return [...stats, ...saves]
}

/** The four playable classes (docs/SPEC.md §2). */
export const CLASSES: Readonly<Record<ClassId, ClassDefinition>> = {
  worker: {
    id: 'worker',
    name: 'The Worker',
    statModifiers: { strength: 10 },
    saveModifiers: { body: 5, mind: 5, spirit: 5 },
    fixedSkills: ['Tinkering'],
    skillChoices: [{ options: ['Alchemy', 'Boating'] }],
    startingSkillPoints: 10,
    traits: [
      {
        name: 'Tenacity',
        description: 'When you roll a critical success, you gain 1 Skill Point.',
      },
    ],
    eligibleRucksacks: ['Excavation', 'Exertion', 'Exploration'],
  },
  philosopher: {
    id: 'philosopher',
    name: 'The Philosopher',
    statModifiers: { intellect: 10 },
    saveModifiers: { mind: 5 },
    fixedSkills: ['Literacy'],
    skillChoices: [{ options: ['Basic Care', 'Alchemy'] }, { options: ['Knowledge', 'Perception'] }],
    startingSkillPoints: 7,
    traits: [
      {
        name: 'Rational',
        description: 'When you roll a critical success, nearby party members gain 5 Hope.',
      },
      {
        name: 'Loss of Reason',
        description: 'When you roll a critical failure, nearby party members lose 5 Hope.',
      },
    ],
    eligibleRucksacks: ['Examination', 'Experimentation', 'Exploration'],
  },
  stranger: {
    id: 'stranger',
    name: 'The Stranger',
    statModifiers: { intellect: 5, will: 5 },
    saveModifiers: { mind: 40, body: -10, spirit: -10 },
    fixedSkills: ['Foglore', 'Fog Vision'],
    skillChoices: [],
    startingSkillPoints: 5,
    traits: [
      {
        name: 'Odd Presence',
        description:
          'When non-Stranger party members touch you or wake up in your presence, they lose 2 Hope.',
      },
    ],
    eligibleRucksacks: ['Extraction', 'Excommunication', 'Exploration'],
  },
  hunter: {
    id: 'hunter',
    name: 'The Hunter',
    statModifiers: { will: 10 },
    saveModifiers: { body: 5, spirit: 10 },
    fixedSkills: [],
    skillChoices: [{ options: ['Archery', 'Firearms'] }, { options: ['Hiding', 'Animals'] }],
    startingSkillPoints: 5,
    traits: [
      {
        name: 'Thrill of the Hunt',
        description: 'When you roll a critical success on a Will check, increase your Will by 1.',
      },
      {
        name: 'Falling Prey',
        description: 'When you Despair, all nearby party members must succeed a Hope Save or Despair as well.',
      },
    ],
    eligibleRucksacks: ['Extermination', 'Exhibition', 'Exploration'],
  },
}

export const CLASS_IDS: readonly ClassId[] = ['worker', 'philosopher', 'stranger', 'hunter']

export function getClass(classId: ClassId): ClassDefinition {
  return CLASSES[classId]
}
