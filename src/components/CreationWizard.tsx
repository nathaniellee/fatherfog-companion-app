import { useEffect, useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import { useNavigate } from 'react-router'
import { AttributeRollStep } from './AttributeRollStep'
import { ClassSelectStep } from './ClassSelectStep'
import { ClassTraitsStep } from './ClassTraitsStep'
import { EquipmentStep } from './EquipmentStep'
import { FlavorStep } from './FlavorStep'
import { PersonalDetailsStep } from './PersonalDetailsStep'
import { SkillsStep } from './SkillsStep'
import { SummaryStep } from './SummaryStep'
import { VitalsStep } from './VitalsStep'
import { SAVE_LABELS, STAT_LABELS } from './labels'
import { generateId } from '../domain/id'
import {
  type AttributeDraft,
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
} from '../domain/creation'
import { getClass } from '../domain/data/classes'
import { selectRucksack } from '../domain/equipment'
import { finalizePersonalDetails, personalDetailsComplete, rollPronouns, setName, setPronouns } from '../domain/personalDetails'
import { CREATION_STEPS, type CreationDraft, EMPTY_CREATION_DRAFT } from '../domain/roster'
import { togglePurchasedSkill } from '../domain/skillTree'
import type { Character, ClassId, CloakColor, Rng, RucksackId, SaveKey, SkillId, StatKey } from '../domain/types'
import { clearDraft, loadDraft, saveActiveCharacterId, saveDraft, saveNewCharacter } from '../storage/characterStorage'
import { APP_MAX_WIDTH_PX, TRACKER_MAX_WIDTH_PX } from '../theme'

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
const DONE = CREATION_STEPS.length

type CharacterUpdate = (character: Character | null) => Character | null

/** The creation workflow (docs/SPEC.md §0), resuming the stored draft if there is one. */
export function CreationWizard() {
  const navigate = useNavigate()
  const [initialDraft] = useState(() => loadDraft() ?? EMPTY_CREATION_DRAFT)
  const [draft, setDraft] = useState<CreationDraft>(initialDraft)
  const [saveFailed, setSaveFailed] = useState(false)
  const created = useRef(false)
  const { activeStep, stats, saves, character } = draft

  // Only changes are stored, so just opening the wizard does not leave a draft behind.
  useEffect(() => {
    if (draft !== initialDraft) saveDraft(draft)
  }, [draft, initialDraft])

  const setActiveStep = (step: number) => setDraft((prev) => ({ ...prev, activeStep: step }))
  const setStats = (next: AttributeDraft<StatKey>) => setDraft((prev) => ({ ...prev, stats: next }))
  const setSaves = (next: AttributeDraft<SaveKey>) => setDraft((prev) => ({ ...prev, saves: next }))
  const setCharacter = (next: Character | CharacterUpdate) =>
    setDraft((prev) => ({ ...prev, character: typeof next === 'function' ? next(prev.character) : next }))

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

  const createFinalCharacter = () => {
    // Navigation is not instant, so a double tap must not save twice.
    if (created.current || !character || !personalDetailsComplete(character)) return
    const saved = saveNewCharacter(finalizePersonalDetails(character))
    if (!saved) {
      setSaveFailed(true)
      return
    }
    created.current = true
    saveActiveCharacterId(saved.id)
    clearDraft()
    navigate('/characters')
  }

  return (
    <>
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
        {CREATION_STEPS.map((label) => (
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

        {saveFailed && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Your character could not be saved. Browser storage may be full or blocked.
          </Alert>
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
    </>
  )
}
