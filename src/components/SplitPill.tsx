import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { Pool } from '../domain/types'
import { MIN_TOUCH_TARGET_PX, INLINE_ENTRY_SURFACE_SX } from '../theme'
import { NumberEntry } from './NumberEntry'

interface SplitPillProps {
  label: string
  pool: Pool
  /** Makes both halves editable in place, committing whole numbers. */
  onCommit?: (part: keyof Pool, value: number) => void
}

const HALF = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  py: 1,
} as const

const VALUE_FONT_PX = 28
const VALUE_LINE_HEIGHT = 1.1
/** Pulls the full-size touch target into the padding, so the pill keeps its read-only height. */
const ENTRY_MARGIN_PX = (VALUE_FONT_PX * VALUE_LINE_HEIGHT - MIN_TOUCH_TARGET_PX) / 2

/** `Current | Maximum` split readout. */
export function SplitPill({ label, pool, onCommit }: SplitPillProps) {
  const surface = onCommit && INLINE_ENTRY_SURFACE_SX
  const renderValue = (part: keyof Pool, partLabel: string) =>
    onCommit ? (
      <NumberEntry
        label={`${partLabel} ${label}`}
        value={pool[part]}
        onCommit={(value) => onCommit(part, value)}
        sx={{ fontSize: VALUE_FONT_PX, my: `${ENTRY_MARGIN_PX}px` }}
      />
    ) : (
      <Typography sx={{ fontSize: VALUE_FONT_PX, fontWeight: 700, lineHeight: VALUE_LINE_HEIGHT }}>
        {pool[part]}
      </Typography>
    )

  return (
    <Stack spacing={1}>
      <Typography variant="overline" sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.secondary' }}>
        {label}
      </Typography>
      <Box
        role="group"
        aria-label={`${label}: ${pool.current} of ${pool.max}`}
        sx={{
          display: 'flex',
          borderRadius: 999,
          border: 2,
          borderColor: 'primary.main',
          overflow: 'hidden',
          bgcolor: 'background.default',
        }}
      >
        <Box sx={{ ...HALF, ...surface }}>
          {renderValue('current', 'Current')}
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Current
          </Typography>
        </Box>
        <Box sx={{ width: 2, bgcolor: 'primary.main' }} aria-hidden />
        <Box sx={{ ...HALF, bgcolor: 'rgba(201, 212, 197, 0.08)', ...surface }}>
          {renderValue('max', 'Maximum')}
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Maximum
          </Typography>
        </Box>
      </Box>
    </Stack>
  )
}
