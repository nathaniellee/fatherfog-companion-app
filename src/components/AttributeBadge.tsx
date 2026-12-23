import Box from '@mui/material/Box'
import InputBase from '@mui/material/InputBase'
import Typography from '@mui/material/Typography'
import { NUMBER_ENTRY_SURFACE_SX } from '../theme'
import { NumberEntry } from './NumberEntry'

const BADGE_SIZE_PX = 88

interface AttributeBadgeProps {
  label: string
  value: number | null
  /** Selection highlight for selectable badges (e.g. roll targets). Omit for a plain badge. */
  selected?: boolean
  /** Edit mode; the props below only apply to it. Omit for a read-only badge. */
  editing?: boolean
  /** Raw text while editing (may be partial or invalid). */
  draftText?: string
  invalid?: boolean
  min?: number
  max?: number
  onDraftTextChange?: (text: string) => void
  /** Makes the value editable in place, committing whole numbers. Unrelated to `editing`. */
  onCommit?: (value: number) => void
}

/** Circular stat/save badge; shows `—` until a value exists, or a numeric input in edit mode. */
export function AttributeBadge({
  label,
  value,
  selected,
  editing = false,
  draftText = '',
  invalid = false,
  min,
  max,
  onDraftTextChange,
  onCommit,
}: AttributeBadgeProps) {
  const ringColor =
    invalid ? 'error.main' : value === null || selected === false ? 'divider' : 'primary.main'
  const editableInPlace = onCommit !== undefined && value !== null
  const labelColor = invalid ? 'error.main' : selected ? 'primary.main' : 'text.secondary'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, flex: 1 }}>
      <Box
        sx={{
          width: BADGE_SIZE_PX,
          height: BADGE_SIZE_PX,
          borderRadius: '50%',
          border: 3,
          borderColor: ringColor,
          bgcolor: selected ? 'action.selected' : 'background.default',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'border-color 150ms, background-color 150ms',
          ...(editableInPlace && NUMBER_ENTRY_SURFACE_SX),
        }}
      >
        {editableInPlace ? (
          <NumberEntry
            label={label}
            value={value}
            onCommit={onCommit}
            sx={{ height: '100%', borderRadius: '50%', fontSize: 32 }}
          />
        ) : editing ? (
          <InputBase
            value={draftText}
            onChange={(e) => onDraftTextChange?.(e.target.value)}
            placeholder="—"
            error={invalid}
            slotProps={{
              input: {
                inputMode: 'numeric',
                pattern: '[0-9]*',
                maxLength: 2,
                'aria-label': `${label} (${min}–${max})`,
                'aria-invalid': invalid,
                style: { textAlign: 'center' },
              },
            }}
            sx={{ width: 64, fontSize: 32, fontWeight: 700, '& input': { p: 0 } }}
          />
        ) : (
          <Typography
            component="span"
            aria-label={`${label}: ${value ?? 'not rolled'}`}
            sx={{ fontSize: 32, fontWeight: 700, color: value === null ? 'text.secondary' : 'text.primary' }}
          >
            {value ?? '—'}
          </Typography>
        )}
      </Box>
      <Typography
        variant="overline"
        sx={{ lineHeight: 1.2, fontWeight: 700, color: labelColor }}
      >
        {label}
      </Typography>
    </Box>
  )
}
