import { useState } from 'react'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { getSkill } from '../domain/data/skills'
import {
  STANDARD_HOPE_LOSS,
  bitOfHopeLoss,
  formatD100,
  isSuccessOutcome,
  performRoll,
  skillBonus,
} from '../domain/roll'
import { sortByLastUpdated } from '../domain/roster'
import type { Character, RollOutcome, RollResult, Rng, StatKey } from '../domain/types'
import { loadCharacters } from '../storage/characterStorage'
import { APP_MAX_WIDTH_PX } from '../theme'
import { RollDialog, type RollSelection } from './RollDialog'
import { STAT_LABELS, formatSigned, ownedSkillLabel } from './labels'

const STAT_KEYS: readonly StatKey[] = ['strength', 'intellect', 'will']

const OUTCOME_LABELS: Readonly<Record<RollOutcome, string>> = {
  criticalSuccess: 'Critical Success',
  success: 'Success',
  failure: 'Failure',
  criticalFailure: 'Critical Failure',
}

/** Stand-in for an "active character" until one can be chosen: the most recently updated save. */
function loadActiveCharacter(): Character | null {
  return sortByLastUpdated(loadCharacters())[0]?.character ?? null
}

interface RollViewProps {
  /** Injected for deterministic tests. */
  rng?: Rng
}

/**
 * Roll view (docs/SPEC.md §6): a Results panel above the Stat / Save / Death controls.
 * Save and Death are disabled placeholders until their dialogs are built.
 */
export function RollView({ rng = Math.random }: RollViewProps) {
  const [character] = useState(loadActiveCharacter)
  const [statDialogOpen, setStatDialogOpen] = useState(false)
  const [result, setResult] = useState<RollResult | null>(null)

  function rollStat({ targetId, skillId, modifier }: RollSelection) {
    if (!character) return
    const skill = skillId === null ? undefined : character.skills[Number(skillId)]
    setResult(performRoll(character, { kind: 'stat', stat: targetId as StatKey, skill, modifier }, rng))
    setStatDialogOpen(false)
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
        <Button variant="contained" fullWidth disabled={!character} onClick={() => setStatDialogOpen(true)}>
          Stat
        </Button>
        <Button variant="contained" fullWidth disabled>
          Save
        </Button>
        <Button variant="contained" fullWidth disabled>
          Death
        </Button>
      </Stack>
      {character && (
        <RollDialog
          open={statDialogOpen}
          title="Stat Check"
          targets={STAT_KEYS.map((key) => ({ id: key, label: STAT_LABELS[key], value: character.stats[key] }))}
          defaultTargetId="strength"
          skills={character.skills.map((skill, index) => ({
            id: String(index),
            label: ownedSkillLabel(skill),
            bonus: getSkill(skill.skillId).bonus,
          }))}
          onRoll={rollStat}
          onClose={() => setStatDialogOpen(false)}
        />
      )}
    </Stack>
  )
}

function rollDescription({ request, targetNumber }: RollResult): string {
  const base = request.stat ? STAT_LABELS[request.stat] : 'Target'
  const skill = request.skill ? ` ${formatSigned(skillBonus(request.skill))} ${ownedSkillLabel(request.skill)}` : ''
  return `${base}${skill} · target ${targetNumber}`
}

function RollResultDisplay({ result }: { result: RollResult }) {
  const success = isSuccessOutcome(result.outcome)
  const { modifier } = result.request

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
          {modifier === 'advantage' ? 'Advantage [+]' : 'Disadvantage [−]'}: rolled{' '}
          {result.dice.map(formatD100).join(' and ')}
        </Typography>
      )}
      {!success && (
        <Typography variant="body2" sx={{ pt: 1 }}>
          Lose {STANDARD_HOPE_LOSS} Hope, or {bitOfHopeLoss(result.roll)} Bit of Hope.
        </Typography>
      )}
    </Stack>
  )
}
