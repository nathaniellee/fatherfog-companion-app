import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

/** Placeholder until the Dice Roller (docs/SPEC.md §6) is built. */
export function DiceRollerView() {
  return (
    <Stack spacing={1} sx={{ py: 6, textAlign: 'center' }}>
      <Typography variant="h5" component="h1">
        Dice Roller
      </Typography>
      <Typography sx={{ color: 'text.secondary' }}>Dice Roller coming soon</Typography>
    </Stack>
  )
}
