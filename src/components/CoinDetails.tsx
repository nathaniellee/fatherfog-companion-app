import { useState } from 'react'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { MAX_COIN } from '../domain/coin'
import { parseIntegerEntry } from '../domain/numericFields'
import { selectAfterFocus } from './selectAfterFocus'

/** As many digits as the largest balance has; a minus sign uses one of them. */
const AMOUNT_MAX_LENGTH = String(MAX_COIN).length

const CENTERED_INPUT_SX = { '& input': { textAlign: 'center', fontWeight: 700 } } as const
const ADJUST_BUTTON_SX = { flexShrink: 0, px: 0, fontSize: '1.5rem', lineHeight: 1 } as const

interface CoinDetailsProps {
  coin: number
  /** Receives the amount to add, negative to subtract. */
  onAdjust: (delta: number) => void
}

/** Dialog body for Coin: the current balance, and an amount to subtract from or add to it. */
export const CoinDetails = ({ coin, onAdjust }: CoinDetailsProps) => {
  const [text, setText] = useState('0')
  const amount = parseIntegerEntry(text)

  const adjust = (sign: 1 | -1) => {
    if (amount !== null) onAdjust(sign * amount)
  }

  return (
    // The top padding keeps the first field's floating label from being clipped.
    <Stack spacing={2.5} sx={{ pt: 1 }}>
      <TextField
        label="Current Coin"
        value={coin}
        fullWidth
        slotProps={{ input: { readOnly: true } }}
        sx={CENTERED_INPUT_SX}
      />
      <Stack direction="row" spacing={1} sx={{ alignItems: 'stretch' }}>
        <Button variant="outlined" aria-label="Subtract Coin" onClick={() => adjust(-1)} sx={ADJUST_BUTTON_SX}>
          -
        </Button>
        <TextField
          label="Amount"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onFocus={(event) => selectAfterFocus(event.target)}
          error={amount === null}
          autoComplete="off"
          fullWidth
          slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: AMOUNT_MAX_LENGTH } }}
          sx={CENTERED_INPUT_SX}
        />
        <Button variant="outlined" aria-label="Add Coin" onClick={() => adjust(1)} sx={ADJUST_BUTTON_SX}>
          +
        </Button>
      </Stack>
    </Stack>
  )
}
