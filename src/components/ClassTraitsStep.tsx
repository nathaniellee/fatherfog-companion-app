import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ClassDefinition } from '../domain/types'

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

          <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {traits.map((trait) => (
              <Box
                component="li"
                key={trait.name}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: 'background.default',
                  border: 1,
                  borderColor: 'divider',
                  borderLeft: 4,
                  borderLeftColor: 'primary.main',
                }}
              >
                {/* Same scale as the Select your Class cards: body1 bold title, body2 text. */}
                <Typography component="h3" sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.primary', mb: 0.5 }}>
                  {trait.name}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary' }}>
                  {trait.description}
                </Typography>
              </Box>
            ))}
          </Stack>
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
