import { type KeyboardEvent, useState } from 'react'
import InputBase, { type InputBaseProps } from '@mui/material/InputBase'
import type { SxProps, Theme } from '@mui/material/styles'

interface InlineEntryProps<T extends string | number> {
  label: string
  value: T
  /** The value the typed text stands for, or `null` if it is not a valid one. */
  parse: (raw: string) => T | null
  onCommit: (value: T) => void
  /** Also reports the raw text on every change, and the original value's text when an edit is reverted. */
  onType?: (raw: string) => void
  /** Extra attributes for the `<input>`. */
  inputProps?: InputBaseProps['inputProps']
  sx?: SxProps<Theme>
}

/**
 * Selects the whole value once focus has settled. Focus from a click arrives on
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
 * A value edited in place, shown as plain text at rest. Commits on blur or Enter
 * rather than per keystroke. Text that `parse` rejects reverts to the value from before the
 * edit, as does Escape.
 */
export function InlineEntry<T extends string | number>({
  label,
  value,
  parse,
  onCommit,
  onType,
  inputProps,
  sx,
}: InlineEntryProps<T>) {
  /**
   * Raw text while it is being changed; `null` shows `value`. `original` is kept
   * because `value` itself may follow the typing through `onType`.
   */
  const [draft, setDraft] = useState<{ text: string; original: T } | null>(null)
  const parsed = draft === null ? value : parse(draft.text)
  const invalid = parsed === null

  const type = (text: string) => {
    setDraft({ text, original: draft ? draft.original : value })
    onType?.(text)
  }

  const revert = () => {
    if (draft === null) return
    setDraft(null)
    onType?.(String(draft.original))
  }

  const commit = () => {
    if (draft === null) return
    if (parsed === null) return revert()
    setDraft(null)
    onCommit(parsed)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return // The key belongs to the input method editor.
    if (event.key === 'Enter') event.currentTarget.blur() // Commits, and closes the on-screen keyboard.
    else if (event.key === 'Escape') revert()
  }

  return (
    <InputBase
      value={draft ? draft.text : String(value)}
      onChange={(event) => type(event.target.value)}
      onFocus={(event) => selectAfterFocus(event.target)}
      onBlur={commit}
      onKeyDown={handleKeyDown}
      error={invalid}
      autoComplete="off"
      slotProps={{
        input: {
          ...inputProps,
          'aria-label': label,
          ...{ 'data-1p-ignore': true }, // Keeps 1Password out. Spread because MUI's type has no `data-*` keys.
        },
      }}
      sx={[
        {
          width: '100%',
          minWidth: 0,
          fontWeight: 700,
          '& input': { p: 0, height: '100%' },
          '&.Mui-error': { color: 'error.main' },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
