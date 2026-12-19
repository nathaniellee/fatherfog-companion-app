import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ClassDefinition } from '../domain/types'
import { ClassTraitList } from './ClassTraitList'

interface ClassTraitsStepProps {
  /** The single class the player selected; only its traits are shown. */
  selectedClass: ClassDefinition
  onConfirm: () => void
  onBack: () => void
}

/** Shows the passive Class Traits of the selected class. */
export function ClassTraitsStep({ selectedClass, onConfirm, onBack }: ClassTraitsStepProps) {
  const { name, traits } = selectedClass

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h6" component="h2">
            Class Traits
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Each class handles situations differently, which comes into play during the game.
          </Typography>
        </Stack>

        <Stack spacing={1}>
          <Typography variant="overline" sx={{ lineHeight: 1.2, fontWeight: 700, color: 'text.secondary' }}>
            {name}
          </Typography>

          <ClassTraitList traits={traits} />
        </Stack>

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          <Button size="large" onClick={onBack} sx={{ flexShrink: 0 }}>
            Back
          </Button>
          <Button variant="contained" size="large" fullWidth onClick={onConfirm}>
            Confirm
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
