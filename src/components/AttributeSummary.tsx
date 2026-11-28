import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { SAVE_KEYS, STAT_KEYS } from '../domain/creation'
import { getClass } from '../domain/data/classes'
import type { Character } from '../domain/types'
import { SAVE_LABELS, STAT_LABELS } from './labels'

interface AttributeSummaryProps {
  character: Character
  onBack: () => void
}

/** Placeholder end-of-wizard card until the skills step exists. */
export function AttributeSummary({ character, onBack }: AttributeSummaryProps) {
  const rows = [
    ['Class', character.classId ? getClass(character.classId).name : '—'],
    ...STAT_KEYS.map((k) => [STAT_LABELS[k], character.stats[k]] as const),
    ...SAVE_KEYS.map((k) => [SAVE_LABELS[k], character.saves[k]] as const),
    ['Health', `${character.health.current} / ${character.health.max}`],
    ['Hope', `${character.hope.current} / ${character.hope.max}`],
    ['Skill Points', character.skillPoints],
  ] as const
  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={2}>
        <Typography variant="h6" component="h2">
          Character so far
        </Typography>
        <Stack component="dl" spacing={1} sx={{ m: 0 }}>
          {rows.map(([label, value]) => (
            <Stack key={label} direction="row" sx={{ justifyContent: 'space-between' }}>
              <Typography component="dt" sx={{ color: 'text.secondary' }}>
                {label}
              </Typography>
              <Typography component="dd" sx={{ m: 0, fontWeight: 700 }}>
                {value}
              </Typography>
            </Stack>
          ))}
        </Stack>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Starting skills come next.
        </Typography>
        <Button size="large" onClick={onBack} sx={{ alignSelf: 'flex-start' }}>
          Back
        </Button>
      </Stack>
    </Paper>
  )
}
