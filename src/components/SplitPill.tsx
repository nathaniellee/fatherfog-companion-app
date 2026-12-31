import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { Pool } from '../domain/types'
import { INLINE_ENTRY_SURFACE_SX, MIN_TOUCH_TARGET_PX, VALUE_FONT_PX } from '../theme'
import { NumberEntry } from './NumberEntry'

interface SplitPillProps {
  label: string
  pool: Pool
  /** Makes both halves editable in place, committing whole numbers. */
  onCommit?: (part: keyof Pool, value: number) => void
}

const PARTS = [
  { part: 'current', partLabel: 'Current', bgcolor: 'background.default' },
  { part: 'max', partLabel: 'Maximum', bgcolor: 'background.paper' },
] as const

/** `Current | Maximum` split readout, slim enough for two to share a row on a phone. */
export function SplitPill({ label, pool, onCommit }: SplitPillProps) {
  return (
    <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
      <Typography
        variant="overline"
        sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.secondary', textAlign: 'center' }}
      >
        {label}
      </Typography>
      <Box
        role="group"
        aria-label={`${label}: ${pool.current} of ${pool.max}`}
        sx={{ display: 'flex', borderRadius: 999, border: 2, borderColor: 'primary.main', overflow: 'hidden' }}
      >
        {PARTS.map(({ part, partLabel, bgcolor }) => (
          <Box
            key={part}
            sx={{
              flex: 1,
              minWidth: 0,
              minHeight: MIN_TOUCH_TARGET_PX,
              display: 'flex',
              flexDirection: 'column', // Lets the input fill the full tap height.
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor,
              ...(part === 'max' && { borderLeft: 2, borderColor: 'primary.main' }),
              ...(onCommit && INLINE_ENTRY_SURFACE_SX),
            }}
          >
            {onCommit ? (
              <NumberEntry
                label={`${partLabel} ${label}`}
                value={pool[part]}
                onCommit={(value) => onCommit(part, value)}
                sx={{ fontSize: VALUE_FONT_PX }}
              />
            ) : (
              <Typography sx={{ fontSize: VALUE_FONT_PX, fontWeight: 700 }}>{pool[part]}</Typography>
            )}
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex' }}>
        {PARTS.map(({ part, partLabel }) => (
          <Typography
            key={part}
            variant="caption"
            sx={{ flex: 1, color: 'text.secondary', textAlign: 'center', fontSize: 11, lineHeight: 1.2 }}
          >
            {partLabel}
          </Typography>
        ))}
      </Box>
    </Stack>
  )
}
