import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { APP_MAX_WIDTH_PX } from '../theme'

const ROLL_CONTROLS = ['Stat', 'Save', 'Death'] as const

/**
 * Roll view (docs/SPEC.md §6): a Results panel above the Stat / Save / Death controls.
 * The controls are disabled placeholders until their dialogs are built.
 */
export function RollView() {
  return (
    <Stack spacing={3} sx={{ mx: 'auto', maxWidth: APP_MAX_WIDTH_PX }}>
      <Paper
        component="section"
        aria-label="Results"
        variant="outlined"
        sx={{ minHeight: 160, p: 3, display: 'grid', placeItems: 'center', textAlign: 'center' }}
      >
        <Typography sx={{ color: 'text.secondary' }}>No rolls yet</Typography>
      </Paper>
      <Stack direction="row" spacing={1}>
        {ROLL_CONTROLS.map((label) => (
          <Button key={label} variant="contained" fullWidth disabled>
            {label}
          </Button>
        ))}
      </Stack>
    </Stack>
  )
}
