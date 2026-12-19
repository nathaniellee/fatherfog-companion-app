import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { Pool } from '../domain/types'

interface SplitPillProps {
  label: string
  pool: Pool
}

const HALF = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  py: 1,
} as const

/** `Current | Maximum` split readout. */
export function SplitPill({ label, pool }: SplitPillProps) {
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
        <Box sx={HALF}>
          <Typography sx={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>{pool.current}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Current
          </Typography>
        </Box>
        <Box sx={{ width: 2, bgcolor: 'primary.main' }} aria-hidden />
        <Box sx={{ ...HALF, bgcolor: 'rgba(201, 212, 197, 0.08)' }}>
          <Typography sx={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>{pool.max}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Maximum
          </Typography>
        </Box>
      </Box>
    </Stack>
  )
}
