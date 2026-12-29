import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { SkillId } from '../domain/types'

interface SkillPointsBadgeProps {
  available: number
  total: number
  /** Smaller pill with a shorter visible label, for tight spots such as a header. */
  compact?: boolean
}

/** Pill showing remaining Skill Points, announced politely as it changes. */
export function SkillPointsBadge({ available, total, compact = false }: SkillPointsBadgeProps) {
  return (
    <Box
      role="status"
      aria-live="polite"
      aria-label={`${available} of ${total} Skill Points available`}
      sx={{
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: compact ? 0.5 : 1,
        px: compact ? 1.5 : 2,
        py: compact ? 0.25 : 0.75,
        whiteSpace: compact ? 'nowrap' : undefined,
        borderRadius: 999,
        border: 2,
        borderColor: available > 0 ? 'primary.main' : 'divider',
        bgcolor: 'background.default',
        alignSelf: 'flex-start',
      }}
    >
      <Typography component="span" sx={{ fontSize: compact ? 20 : 24, fontWeight: 700, lineHeight: 1.1 }}>
        {available}
      </Typography>
      <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
        / {total} {compact ? 'points' : 'Skill Points available'}
      </Typography>
    </Box>
  )
}

interface SkillChipListProps {
  label: string
  skills: readonly SkillId[]
  /** Shown when `skills` is empty. */
  emptyText: string
}

/** Overline label above a wrapping row of read-only skill chips. */
export function SkillChipList({ label, skills, emptyText }: SkillChipListProps) {
  return (
    <Stack spacing={1}>
      <Typography variant="overline" component="h3" sx={{ lineHeight: 1.2, fontWeight: 700, color: 'text.secondary' }}>
        {label}
      </Typography>
      {skills.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {emptyText}
        </Typography>
      ) : (
        <Box component="ul" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, listStyle: 'none', m: 0, p: 0 }}>
          {skills.map((id) => (
            <li key={id}>
              <Chip label={id} variant="outlined" sx={{ fontWeight: 600, borderColor: 'primary.main' }} />
            </li>
          ))}
        </Box>
      )}
    </Stack>
  )
}
