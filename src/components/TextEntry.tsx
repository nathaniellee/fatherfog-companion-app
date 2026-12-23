import Box from '@mui/material/Box'
import { parseRequiredText } from '../domain/personalDetails'
import { INLINE_ENTRY_SURFACE_SX } from '../theme'
import { InlineEntry } from './InlineEntry'

interface TextEntryProps {
  label: string
  value: string
  onCommit: (value: string) => void
  /** Also reports the raw text as it is typed. */
  onType?: (raw: string) => void
}

/** Required text edited in place across the full row. Commits trimmed text; blank text reverts. */
export function TextEntry({ label, value, onCommit, onType }: TextEntryProps) {
  return (
    // The outer box is needed because a parent `Stack` resets its children's margins.
    <Box>
      {/* Lets the highlight extend past the text, which stays aligned with and close to its heading. */}
      <Box sx={{ m: -1, borderRadius: 1, ...INLINE_ENTRY_SURFACE_SX }}>
        <InlineEntry
          label={label}
          value={value}
          parse={parseRequiredText}
          onCommit={onCommit}
          onType={onType}
          inputProps={{ enterKeyHint: 'done', placeholder: 'Required' }}
          sx={{ fontSize: 24, '& input': { px: 1, textOverflow: 'ellipsis' } }}
        />
      </Box>
    </Box>
  )
}
