import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import { MIN_TOUCH_TARGET_PX } from '../theme'
import { formatSigned } from './labels'

const PILL_HEIGHT_PX = 36
/** Space between rows, filled by the pills' tap areas so each is still full height. */
const ROW_GAP_PX = MIN_TOUCH_TARGET_PX - PILL_HEIGHT_PX

const SELECTED_SX = {
  bgcolor: 'primary.main',
  color: 'primary.contrastText',
  // Outranks the outlined chip's own pale hover and focus backgrounds.
  '&.MuiChip-clickable:hover, &.MuiChip-clickable.Mui-focusVisible': { bgcolor: 'primary.dark' },
} as const

interface SkillPillProps {
  label: string
  bonus: number
  onClick: () => void
  /** Makes the pill a toggle in this state. Omit for a plain button. */
  selected?: boolean
  /** Set when activating the pill opens a dialog. */
  opensDialog?: boolean
}

/** Compact pill showing a skill's name and target modifier, e.g. `Athletics +10`. */
export const SkillPill = ({ label, bonus, onClick, selected, opensDialog }: SkillPillProps) => (
  <Chip
    label={`${label} ${formatSigned(bonus)}`}
    variant="outlined"
    onClick={onClick}
    aria-pressed={selected}
    aria-haspopup={opensDialog ? 'dialog' : undefined}
    sx={{
      maxWidth: '100%',
      height: PILL_HEIGHT_PX,
      minHeight: PILL_HEIGHT_PX,
      borderRadius: 999,
      fontWeight: 600,
      borderColor: 'primary.main',
      '& .MuiChip-label': { px: 1.25 },
      // Extends the tap area above and below the pill (the extra 1px covers its border).
      '&::after': { content: '""', position: 'absolute', insetInline: 0, insetBlock: `${-ROW_GAP_PX / 2 - 1}px` },
      '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '2px' },
      ...(selected && SELECTED_SX),
    }}
  />
)

interface SkillPillRowProps {
  /** One pill per child; each needs a key. */
  children: ReactNode[]
  'aria-labelledby'?: string
}

/** Wrapping list of skill pills. */
export const SkillPillRow = ({ children, 'aria-labelledby': labelledBy }: SkillPillRowProps) => (
  <Box
    component="ul"
    aria-labelledby={labelledBy}
    sx={{
      display: 'flex',
      flexWrap: 'wrap',
      columnGap: 0.75,
      rowGap: `${ROW_GAP_PX}px`,
      listStyle: 'none',
      m: 0,
      p: 0,
      '& > li': { maxWidth: '100%' },
    }}
  >
    {children}
  </Box>
)
