import { type KeyboardEvent, useState } from 'react'
import InputBase from '@mui/material/InputBase'
import type { SxProps, Theme } from '@mui/material/styles'
import { parseIntegerEntry } from '../domain/numericFields'

interface NumberEntryProps {
  label: string
  value: number
  onCommit: (value: number) => void
  sx?: SxProps<Theme>
}

/**
 * Selects the whole number once focus has settled. Focus from a click arrives on
 * mousedown; selecting while the button is still down puts the pressed pointer on
 * selected text (which can bring up the system menu) and lets a slight drag shrink
 * the selection, so wait for the release.
 */
function selectAfterFocus(input: HTMLInputElement | HTMLTextAreaElement) {
  const select = () =>
    requestAnimationFrame(() => {
      if (document.activeElement === input) input.select()
    })
  if (input.matches(':active')) window.addEventListener('mouseup', select, { once: true })
  else select()
}

/**
 * A number edited in place. Commits on blur or Enter rather than per keystroke,
 * so a half-typed value never clamps a coupled field. Text that is not a whole
 * number reverts to `value`, as does Escape.
 */
export function NumberEntry({ label, value, onCommit, sx }: NumberEntryProps) {
  /** Raw text while it is being changed; `null` shows `value`. */
  const [draft, setDraft] = useState<string | null>(null)
  const parsed = draft === null ? value : parseIntegerEntry(draft)
  const invalid = parsed === null

  const commit = () => {
    setDraft(null)
    if (draft !== null && parsed !== null) onCommit(parsed)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === 'Enter') event.currentTarget.blur() // Commits, and closes the on-screen keyboard.
    else if (event.key === 'Escape') setDraft(null)
  }

  return (
    <InputBase
      value={draft ?? String(value)}
      onChange={(event) => setDraft(event.target.value)}
      onFocus={(event) => selectAfterFocus(event.target)}
      onBlur={commit}
      onKeyDown={handleKeyDown}
      error={invalid}
      autoComplete="off"
      slotProps={{
        input: {
          inputMode: 'numeric',
          maxLength: 3,
          'aria-label': label,
          ...{ 'data-1p-ignore': true }, // Keeps 1Password out. Spread because MUI's type has no `data-*` keys.
        },
      }}
      sx={[
        {
          width: '100%',
          minWidth: 0,
          fontWeight: 700,
          '& input': { p: 0, height: '100%', textAlign: 'center' },
          '&.Mui-error': { color: 'error.main' },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
