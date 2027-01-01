import { useState } from 'react'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import { lookupDespairResult } from '../domain/data/despairTable'
import { getSkill } from '../domain/data/skills'
import {
  STANDARD_HOPE_LOSS,
  bitOfHopeLoss,
  formatD100,
  isSuccessOutcome,
  performRoll,
  rollDeath,
  skillBonus,
} from '../domain/roll'
import type {
  DeathOutcome,
  DeathRollResult,
  RollOutcome,
  RollRequest,
  RollResult,
  Rng,
  SaveKey,
  StatKey,
} from '../domain/types'
import { loadActiveCharacter } from '../storage/characterStorage'
import { APP_MAX_WIDTH_PX } from '../theme'
import { RollDialog, type RollSelection } from './RollDialog'
import { SAVE_LABELS, STAT_LABELS, formatSigned, ownedSkillLabel } from './labels'

const STAT_KEYS: readonly StatKey[] = ['strength', 'intellect', 'will']
const SAVE_KEYS: readonly SaveKey[] = ['body', 'mind', 'spirit']
/** Target id for a Hope Save, offered alongside the Saves. */
const HOPE_TARGET_ID = 'hope'
const HOPE_LABEL = 'Hope'

const OUTCOME_LABELS: Readonly<Record<RollOutcome, string>> = {
  criticalSuccess: 'Critical Success',
  success: 'Success',
  failure: 'Failure',
  criticalFailure: 'Critical Failure',
}

interface RollViewProps {
  /** Injected for deterministic tests. */
  rng?: Rng
}

/**
 * Roll view (docs/SPEC.md §6): a Results panel above the Stat / Save / Death controls,
 * with a link to the active character underneath.
 * Results are display-only: rolling never changes the saved character.
 */
export function RollView({ rng = Math.random }: RollViewProps) {
  const [saved] = useState(loadActiveCharacter)
  const character = saved?.character ?? null
  const [openDialog, setOpenDialog] = useState<'stat' | 'save' | 'death' | null>(null)
  const [result, setResult] = useState<RollResult | DeathRollResult | null>(null)

  const skillOptions = character?.skills.map((skill, index) => ({
    id: String(index),
    label: ownedSkillLabel(skill),
    bonus: getSkill(skill.skillId).bonus,
  }))

  function roll(target: Pick<RollRequest, 'kind' | 'stat' | 'save'>, { skillId, modifier }: RollSelection) {
    if (!character) return
    const skill = skillId === null ? undefined : character.skills[Number(skillId)]
    setResult(
      target.kind === 'death'
        ? rollDeath(character, { skill, modifier }, rng)
        : performRoll(character, { ...target, skill, modifier }, rng),
    )
    setOpenDialog(null)
  }

  function rollStat(selection: RollSelection) {
    roll({ kind: 'stat', stat: selection.targetId as StatKey }, selection)
  }

  function rollSave(selection: RollSelection) {
    const { targetId } = selection
    roll(targetId === HOPE_TARGET_ID ? { kind: 'hope' } : { kind: 'save', save: targetId as SaveKey }, selection)
  }

  return (
    <Stack spacing={3} sx={{ mx: 'auto', maxWidth: APP_MAX_WIDTH_PX }}>
      <Paper
        component="section"
        aria-label="Results"
        aria-live="polite"
        variant="outlined"
        sx={{ minHeight: 160, p: 3, display: 'grid', placeItems: 'center', textAlign: 'center' }}
      >
        {!character ? (
          <Typography sx={{ color: 'text.secondary' }}>Create a character to start rolling.</Typography>
        ) : result ? (
          <RollResultDisplay result={result} />
        ) : (
          <Typography sx={{ color: 'text.secondary' }}>No rolls yet</Typography>
        )}
      </Paper>
      <Stack direction="row" spacing={1}>
        <Button variant="contained" fullWidth disabled={!character} onClick={() => setOpenDialog('stat')}>
          Stat
        </Button>
        <Button variant="contained" fullWidth disabled={!character} onClick={() => setOpenDialog('save')}>
          Save
        </Button>
        <Button variant="contained" fullWidth disabled={!character} onClick={() => setOpenDialog('death')}>
          Death
        </Button>
      </Stack>
      {saved && character && (
        <>
          <Button
            component={Link}
            to={`/characters/${encodeURIComponent(saved.id)}`}
            sx={{ alignSelf: 'center', textAlign: 'center', textTransform: 'none', overflowWrap: 'anywhere' }}
          >
            {`Character: ${character.name}`}
          </Button>
          <RollDialog
            open={openDialog === 'stat'}
            title="Stat Check"
            targets={STAT_KEYS.map((key) => ({ id: key, label: STAT_LABELS[key], value: character.stats[key] }))}
            defaultTargetId="strength"
            skills={skillOptions}
            onRoll={rollStat}
            onClose={() => setOpenDialog(null)}
          />
          <RollDialog
            open={openDialog === 'save'}
            title="Save"
            targets={[
              ...SAVE_KEYS.map((key) => ({ id: key, label: SAVE_LABELS[key], value: character.saves[key] })),
              { id: HOPE_TARGET_ID, label: HOPE_LABEL, value: character.hope.current },
            ]}
            defaultTargetId="body"
            skills={skillOptions}
            onRoll={rollSave}
            onClose={() => setOpenDialog(null)}
          />
          <RollDialog
            open={openDialog === 'death'}
            title="Death Save"
            targets={[{ id: 'body', label: SAVE_LABELS.body, value: character.saves.body }]}
            defaultTargetId="body"
            skills={skillOptions}
            onRoll={(selection) => roll({ kind: 'death' }, selection)}
            onClose={() => setOpenDialog(null)}
          />
        </>
      )}
    </Stack>
  )
}

function rollTargetLabel({ kind, stat, save }: RollRequest): string {
  if (stat) return STAT_LABELS[stat]
  if (save) return `${SAVE_LABELS[save]} Save`
  return kind === 'hope' ? `${HOPE_LABEL} Save` : 'Death Save'
}

function rollDescription({ request, targetNumber }: RollResult): string {
  const base = rollTargetLabel(request)
  const skill = request.skill ? ` ${formatSigned(skillBonus(request.skill))} ${ownedSkillLabel(request.skill)}` : ''
  return `${base}${skill} · target ${targetNumber}`
}

function DeathOutcomeDisplay({ outcome }: { outcome: DeathOutcome }) {
  if (outcome.dead) {
    return (
      <Typography variant="h5" component="p" sx={{ pt: 1, fontWeight: 700, color: 'error.main' }}>
        Dead
      </Typography>
    )
  }
  const { healedTo, deathTableEntry } = outcome
  return (
    <Stack spacing={0.5} sx={{ pt: 1 }}>
      <Typography variant="body2">Gain Health up to {healedTo} (the roll, capped at maximum Health).</Typography>
      <Typography variant="overline" component="p" sx={{ pt: 1, lineHeight: 1.2, color: 'text.secondary' }}>
        Death’s Price
      </Typography>
      <Typography variant="h6" component="p" sx={{ fontWeight: 700 }}>
        {deathTableEntry.price}
      </Typography>
      <Typography variant="body2">{deathTableEntry.effect}</Typography>
    </Stack>
  )
}

function FailedHopeSaveDisplay({ roll }: { roll: number }) {
  return (
    <Stack spacing={0.5} sx={{ pt: 1 }}>
      <Typography variant="body2">Gain {roll} Hope up to your Maximum Hope.</Typography>
      <Typography variant="body2">
        <Typography component="span" variant="inherit" sx={{ mr: 0.5 }}>
          Despair result:
        </Typography>
        <Typography component="span" variant="inherit" sx={{ fontWeight: 700 }}>
          {lookupDespairResult(roll).name}
        </Typography>
      </Typography>
    </Stack>
  )
}

function RollResultDisplay({ result }: { result: RollResult | DeathRollResult }) {
  const success = isSuccessOutcome(result.outcome)
  const { kind, modifier } = result.request
  const isHopeSave = kind === 'hope'
  const losesHopeOnFailure = !isHopeSave && kind !== 'death'

  return (
    <Stack spacing={0.5} sx={{ alignItems: 'center' }}>
      <Typography
        aria-label={`Rolled ${formatD100(result.roll)}`}
        sx={{ fontSize: 64, fontWeight: 700, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}
      >
        {formatD100(result.roll)}
      </Typography>
      <Typography
        variant="h6"
        component="p"
        sx={{ fontWeight: 700, color: success ? 'success.main' : 'error.main' }}
      >
        {OUTCOME_LABELS[result.outcome]}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {rollDescription(result)}
      </Typography>
      {modifier !== 'none' && (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {modifier === 'advantage' ? 'Advantage' : 'Disadvantage'}: rolled{' '}
          {result.dice.map(formatD100).join(' and ')}
        </Typography>
      )}
      {'dead' in result && <DeathOutcomeDisplay outcome={result} />}
      {!success && isHopeSave && <FailedHopeSaveDisplay roll={result.roll} />}
      {!success && losesHopeOnFailure && (
        <Typography variant="body2" sx={{ pt: 1 }}>
          Lose {STANDARD_HOPE_LOSS} Hope, or {bitOfHopeLoss(result.roll)} Bit of Hope.
        </Typography>
      )}
    </Stack>
  )
}
