import { useState } from 'react'
import Box from '@mui/material/Box'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import { AttributeRollStep } from './components/AttributeRollStep'
import { AttributeSummary } from './components/AttributeSummary'
import { ClassSelectStep } from './components/ClassSelectStep'
import { ClassTraitsStep } from './components/ClassTraitsStep'
import { EquipmentStep } from './components/EquipmentStep'
import { SkillsStep } from './components/SkillsStep'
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
  selectClassSkillChoice,
  setBaseAttributes,
} from './domain/creation'
import { getClass } from './domain/data/classes'
import { selectRucksack } from './domain/equipment'
import { togglePurchasedSkill } from './domain/skillTree'
import type { Character, ClassId, RucksackId, SaveKey, SkillId, StatKey } from './domain/types'
import { APP_MAX_WIDTH_PX, TRACKER_MAX_WIDTH_PX } from './theme'

const STEPS = ['Stats', 'Saves', 'Class', 'Traits', 'Health & Hope', 'Skills', 'Equipment'] as const
const [STATS_STEP, SAVES_STEP, CLASS_STEP, TRAITS_STEP, VITALS_STEP, SKILLS_STEP, EQUIPMENT_STEP] = [0, 1, 2, 3, 4, 5, 6]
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
            onConfirm={() => setActiveStep(SKILLS_STEP)}
            onBack={() => setActiveStep(TRAITS_STEP)}
          />
        )}

        {activeStep === SKILLS_STEP && character?.classId && (
          <SkillsStep
            character={character}
            onSelectChoice={selectChoice}
            onToggleSkill={toggleSkill}
            onConfirm={() => setActiveStep(EQUIPMENT_STEP)}
            onBack={() => setActiveStep(VITALS_STEP)}
          />
        )}

        {activeStep === EQUIPMENT_STEP && character?.classId && (
          <EquipmentStep
            character={character}
            onSelectRucksack={chooseRucksack}
            onConfirm={() => character.rucksackId && setActiveStep(DONE)}
            onBack={() => setActiveStep(SKILLS_STEP)}
          />
        )}

        {activeStep === DONE && character && (
          <AttributeSummary character={character} onBack={() => setActiveStep(EQUIPMENT_STEP)} />
        )}
      </Box>
    </Box>
  )
}
