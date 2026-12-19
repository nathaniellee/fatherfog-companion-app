import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { SAVE_KEYS, STAT_KEYS, deriveDefense } from '../domain/creation'
import { getClass } from '../domain/data/classes'
import { getBrooch, getLegacyArtifact, getTrinket } from '../domain/data/flavor'
import { inventoryItemLabel } from '../domain/equipment'
import { availableSkillPoints } from '../domain/skillTree'
import type { Character } from '../domain/types'
import { SAVE_LABELS, STAT_LABELS } from './labels'

interface AttributeSummaryProps {
  character: Character
  onBack: () => void
}

/** End-of-wizard summary of the character built so far. */
export function AttributeSummary({ character, onBack }: AttributeSummaryProps) {
  const { broochIndex, trinketIndex, legacyArtifact } = character
  const rows = [
    ['Name', character.name || '—'],
    ['Pronouns', character.pronouns || '—'],
    ['Class', character.classId ? getClass(character.classId).name : '—'],
    ...STAT_KEYS.map((k) => [STAT_LABELS[k], character.stats[k]] as const),
    ...SAVE_KEYS.map((k) => [SAVE_LABELS[k], character.saves[k]] as const),
    ['Health', `${character.health.current} / ${character.health.max}`],
    ['Hope', `${character.hope.current} / ${character.hope.max}`],
    ['Skill Points', availableSkillPoints(character)],
    ['Skills', character.skills.map((s) => s.skillId).join(', ') || '—'],
    ['Rucksack', character.rucksackId ?? '—'],
    ['Rations', character.rations],
    ['Equipment', character.inventory.map(inventoryItemLabel).join(', ') || 'None'],
    ['Defense', deriveDefense(character)],
    ['Coin', character.coin],
    ['Cloak', character.cloakColor ?? '—'],
    ['Brooch', broochIndex === null ? '—' : getBrooch(broochIndex).title],
    ['Trinket', trinketIndex === null ? '—' : getTrinket(trinketIndex).title],
    [
      'Legacy Artifact',
      !legacyArtifact ? '—' : legacyArtifact.revealed ? getLegacyArtifact(legacyArtifact.index).title : 'Secret',
    ],
  ] as const
  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={2}>
        <Typography variant="h6" component="h2">
          Character so far
        </Typography>
        <Stack component="dl" spacing={1} sx={{ m: 0 }}>
          {rows.map(([label, value]) => (
            <Stack key={label} direction="row" sx={{ justifyContent: 'space-between', gap: 2 }}>
              <Typography component="dt" sx={{ color: 'text.secondary', flexShrink: 0 }}>
                {label}
              </Typography>
              <Typography component="dd" sx={{ m: 0, fontWeight: 700, textAlign: 'right', overflowWrap: 'anywhere' }}>
                {value}
              </Typography>
            </Stack>
          ))}
        </Stack>
        <Button size="large" onClick={onBack} sx={{ alignSelf: 'flex-start' }}>
          Back
        </Button>
      </Stack>
    </Paper>
  )
}
