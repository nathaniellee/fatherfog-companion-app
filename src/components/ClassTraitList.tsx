import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ClassTrait } from '../domain/types'

interface ClassTraitListProps {
  traits: readonly ClassTrait[]
  headingComponent?: 'h3' | 'h4'
}

/** Cards naming and describing each Class Trait. */
export function ClassTraitList({ traits, headingComponent = 'h3' }: ClassTraitListProps) {
  return (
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
          <Typography
            component={headingComponent}
            sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.primary', mb: 0.5 }}
          >
            {trait.name}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {trait.description}
          </Typography>
        </Box>
      ))}
    </Stack>
  )
}
