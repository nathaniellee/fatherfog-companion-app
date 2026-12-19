import { useState } from 'react'
import Box from '@mui/material/Box'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import { AttributeRollStep } from './components/AttributeRollStep'
import { ClassSelectStep } from './components/ClassSelectStep'
import { ClassTraitsStep } from './components/ClassTraitsStep'
import { EquipmentStep } from './components/EquipmentStep'
import { FlavorStep } from './components/FlavorStep'
import { PersonalDetailsStep } from './components/PersonalDetailsStep'
import { SkillsStep } from './components/SkillsStep'
import { SummaryStep } from './components/SummaryStep'
import { VitalsStep } from './components/VitalsStep'
import { SAVE_LABELS, STAT_LABELS } from './components/labels'
import { generateId } from './domain/id'
import {
  type AttributeDraft,
  EMPTY_SAVES_DRAFT,
  EMPTY_STATS_DRAFT,
  SAVE_DICE,
  SAVE_KEYS,
  STAT_DICE,
  STAT_KEYS,
  applyClass,
  completeDraft,
  createCharacterFromBase,
  rollBaseSaves,
  rollBaseStats,
  rollBrooch,
  rollCloakColor,
  rollCoinStory,
  rollTrinket,
  selectClassSkillChoice,
  selectCloakColor,
  setBaseAttributes,
} from './domain/creation'
import { getClass } from './domain/data/classes'
import { selectRucksack } from './domain/equipment'
import { finalizePersonalDetails, personalDetailsComplete, rollPronouns, setName, setPronouns } from './domain/personalDetails'
import { togglePurchasedSkill } from './domain/skillTree'
import type { Character, ClassId, CloakColor, Rng, RucksackId, SaveKey, SkillId, StatKey } from './domain/types'
import { APP_MAX_WIDTH_PX, TRACKER_MAX_WIDTH_PX } from './theme'

// Flavor resolves before Skills so Coin Story / Legacy Artifact grants and bonus
// Skill Points are in place before any purchase. Personal Details come last (docs/SPEC.md §0).
const STEPS = ['Stats', 'Saves', 'Class', 'Traits', 'Health & Hope', 'Equipment', 'Flavor', 'Skills', 'Details'] as const
const [
  STATS_STEP,
  SAVES_STEP,
  CLASS_STEP,
  TRAITS_STEP,
  VITALS_STEP,
  EQUIPMENT_STEP,
  FLAVOR_STEP,
  SKILLS_STEP,
  DETAILS_STEP,
] = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const DONE = STEPS.length

export default function App() {
  const [activeStep, setActiveStep] = useState(0)
  const [stats, setStats] = useState<AttributeDraft<StatKey>>(EMPTY_STATS_DRAFT)
  const [saves, setSaves] = useState<AttributeDraft<SaveKey>>(EMPTY_SAVES_DRAFT)
  const [character, setCharacter] = useState<Character | null>(null)

  const confirmSaves = () => {
    const baseStats = completeDraft(stats, STAT_KEYS)
    const baseSaves = completeDraft(saves, SAVE_KEYS)
    if (!baseStats || !baseSaves) return
    // Revisiting earlier steps keeps the chosen class; only base rolls change.
    setCharacter((prev) =>
      prev
        ? setBaseAttributes(prev, baseStats, baseSaves)
        : createCharacterFromBase({ id: generateId() }, baseStats, baseSaves),
    )
    setActiveStep(CLASS_STEP)
  }

  const confirmClass = (classId: ClassId) => {
    setCharacter((prev) => (prev ? applyClass(prev, classId) : prev))
    setActiveStep(TRAITS_STEP)
  }

  const selectChoice = (choiceIndex: number, skillId: SkillId) =>
    setCharacter((prev) => (prev ? selectClassSkillChoice(prev, choiceIndex, skillId) : prev))

  const toggleSkill = (skillId: SkillId) =>
    setCharacter((prev) => (prev ? togglePurchasedSkill(prev, skillId) : prev))

  // Roll outside the updater so StrictMode's double-invoke cannot roll twice.
  const chooseRucksack = (rucksackId: RucksackId) => {
    if (!character) return
    setCharacter(selectRucksack(character, rucksackId, Math.random))
  }

  /** Applies a roll to the current character (again outside the updater). */
  const roll = (fn: (c: Character, rng: Rng) => Character) => {
    if (!character) return
    setCharacter(fn(character, Math.random))
  }

  const update = (fn: (c: Character) => Character) => setCharacter((prev) => (prev ? fn(prev) : prev))

  const confirmPersonalDetails = () => {
    if (!character || !personalDetailsComplete(character)) return
    setCharacter(finalizePersonalDetails(character))
    setActiveStep(DONE)
  }

  // Placeholder: saving and the character sheet are not built yet (docs/SPEC.md §0 step 8).
  const createFinalCharacter = () => update(finalizePersonalDetails)

  return (
    <Box component="main" sx={{ px: 2, py: 3, minHeight: '100dvh' }}>
      {/* Hidden on phones (< sm) to free vertical space; wider than the card on sm+. */}
      <Stepper
        activeStep={activeStep}
        alternativeLabel
        sx={{
          display: { xs: 'none', sm: 'flex' },
          maxWidth: TRACKER_MAX_WIDTH_PX,
          width: '100%',
          mx: 'auto',
          mb: 3,
        }}
      >
        {STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Box sx={{ maxWidth: APP_MAX_WIDTH_PX, mx: 'auto' }}>
        {activeStep === STATS_STEP && (
          <AttributeRollStep
            key="stats"
            title="Roll 6d10 for each Stat"
            keys={STAT_KEYS}
            labels={STAT_LABELS}
            dice={STAT_DICE}
            values={stats}
            onChange={setStats}
            onRoll={() => setStats(rollBaseStats())}
            onConfirm={() => setActiveStep(SAVES_STEP)}
          />
        )}

        {activeStep === SAVES_STEP && (
          <AttributeRollStep
            key="saves"
            title="Roll 5d10 for each Save"
            keys={SAVE_KEYS}
            labels={SAVE_LABELS}
            dice={SAVE_DICE}
            values={saves}
            onChange={setSaves}
            onRoll={() => setSaves(rollBaseSaves())}
            onConfirm={confirmSaves}
            onBack={() => setActiveStep(STATS_STEP)}
          />
        )}

        {activeStep === CLASS_STEP && character && (
          <ClassSelectStep
            initialClassId={character.classId}
            onConfirm={confirmClass}
            onBack={() => setActiveStep(SAVES_STEP)}
          />
        )}

        {activeStep === TRAITS_STEP && character?.classId && (
          <ClassTraitsStep
            selectedClass={getClass(character.classId)}
            onConfirm={() => setActiveStep(VITALS_STEP)}
            onBack={() => setActiveStep(CLASS_STEP)}
          />
        )}

        {activeStep === VITALS_STEP && character && (
          <VitalsStep
            health={character.health}
            hope={character.hope}
            onConfirm={() => setActiveStep(EQUIPMENT_STEP)}
            onBack={() => setActiveStep(TRAITS_STEP)}
          />
        )}

        {activeStep === EQUIPMENT_STEP && character?.classId && (
          <EquipmentStep
            character={character}
            onSelectRucksack={chooseRucksack}
            onConfirm={() => character.rucksackId && setActiveStep(FLAVOR_STEP)}
            onBack={() => setActiveStep(VITALS_STEP)}
          />
        )}

        {activeStep === FLAVOR_STEP && character?.classId && (
          <FlavorStep
            character={character}
            onSelectCloak={(color: CloakColor) => update((c) => selectCloakColor(c, color))}
            onRollCloak={() => roll(rollCloakColor)}
            onRollBrooch={() => roll(rollBrooch)}
            onRollTrinket={() => roll(rollTrinket)}
            onRollCoinStory={() => roll(rollCoinStory)}
            onConfirm={() => setActiveStep(SKILLS_STEP)}
            onBack={() => setActiveStep(EQUIPMENT_STEP)}
          />
        )}

        {activeStep === SKILLS_STEP && character?.classId && (
          <SkillsStep
            character={character}
            onSelectChoice={selectChoice}
            onToggleSkill={toggleSkill}
            onConfirm={() => setActiveStep(DETAILS_STEP)}
            onBack={() => setActiveStep(FLAVOR_STEP)}
          />
        )}

        {activeStep === DETAILS_STEP && character?.classId && (
          <PersonalDetailsStep
            character={character}
            onChangeName={(name) => update((c) => setName(c, name))}
            onChangePronouns={(pronouns) => update((c) => setPronouns(c, pronouns))}
            onRandomizePronouns={() => roll(rollPronouns)}
            onConfirm={confirmPersonalDetails}
            onBack={() => setActiveStep(SKILLS_STEP)}
          />
        )}

        {activeStep === DONE && character && (
          <SummaryStep
            character={character}
            onChangeName={(name) => update((c) => setName(c, name))}
            onChangePronouns={(pronouns) => update((c) => setPronouns(c, pronouns))}
            onCreate={createFinalCharacter}
            onBack={() => setActiveStep(DETAILS_STEP)}
          />
        )}
      </Box>
    </Box>
  )
}
