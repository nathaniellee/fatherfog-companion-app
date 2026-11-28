import { useId, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon'
import Typography from '@mui/material/Typography'
import type { Pool } from '../domain/types'

/** Material "info outline" glyph, inlined to avoid adding @mui/icons-material. */
function InfoOutlinedIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8" />
    </SvgIcon>
  )
}

interface SplitPillProps {
  label: string
  pool: Pool
}

/** `Current | Maximum` split readout. */
function SplitPill({ label, pool }: SplitPillProps) {
  const half = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    py: 1,
  } as const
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
        <Box sx={half}>
          <Typography sx={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>{pool.current}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Current
          </Typography>
        </Box>
        <Box sx={{ width: 2, bgcolor: 'primary.main' }} aria-hidden />
        <Box sx={{ ...half, bgcolor: 'rgba(201, 212, 197, 0.08)' }}>
          <Typography sx={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>{pool.max}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Maximum
          </Typography>
        </Box>
      </Box>
    </Stack>
  )
}

interface VitalsStepProps {
  health: Pool
  hope: Pool
  onConfirm: () => void
  onBack: () => void
}

/** Step 4: show derived Health and starting Hope. */
export function VitalsStep({ health, hope, onConfirm, onBack }: VitalsStepProps) {
  const [infoOpen, setInfoOpen] = useState(false)
  const infoId = useId()

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={3}>
        <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
          <Stack spacing={0.5}>
            <Typography variant="h6" component="h2">
              Health &amp; Hope
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Your starting pools, derived from your Stats.
            </Typography>
          </Stack>
          <IconButton
            aria-label="How Health and Hope are calculated"
            aria-expanded={infoOpen}
            aria-controls={infoId}
            onClick={() => setInfoOpen((open) => !open)}
            color={infoOpen ? 'primary' : 'default'}
            sx={{ mt: -1, mr: -1 }}
          >
            <InfoOutlinedIcon />
          </IconButton>
        </Stack>

        <Collapse in={infoOpen} sx={{ mt: infoOpen ? undefined : '0 !important' }}>
          <Box
            id={infoId}
            role="note"
            sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(143, 163, 173, 0.12)', borderLeft: 3, borderColor: 'secondary.main' }}
          >
            <Typography variant="body2">
              <strong>Health</strong> equals your final <strong>Strength</strong> (after class
              modifiers), and you start at full Health.
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              <strong>Hope</strong> starts at <strong>100</strong>. Some Coin Stories, Legacy
              Artifacts and Despair results can lower it later.
            </Typography>
          </Box>
        </Collapse>

        <SplitPill label="Health" pool={health} />
        <SplitPill label="Hope" pool={hope} />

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
