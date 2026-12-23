import type { SxProps, Theme } from '@mui/material/styles'
import { parseIntegerEntry } from '../domain/numericFields'
import { InlineEntry } from './InlineEntry'

interface NumberEntryProps {
  label: string
  value: number
  onCommit: (value: number) => void
  sx?: SxProps<Theme>
}

/**
 * A whole number edited in place. Committing only once editing ends means a
 * half-typed value never clamps a coupled field.
 */
export function NumberEntry({ label, value, onCommit, sx }: NumberEntryProps) {
  return (
    <InlineEntry
      label={label}
      value={value}
      parse={parseIntegerEntry}
      onCommit={onCommit}
      inputProps={{ inputMode: 'numeric', maxLength: 3 }}
      sx={[{ '& input': { textAlign: 'center' } }, ...(Array.isArray(sx) ? sx : [sx])]}
    />
  )
}
