import Button from '@mui/material/Button'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import type { TableEntry } from '../domain/types'

interface FlavorDetailsProps {
  /** The item's category, e.g. `Cloak`. */
  label: string
  /** A placeholder is shown when it is not set. */
  value: string | null
  /** Every value the item can be changed to. */
  options: readonly TableEntry[]
  /** Shows the options in place of the value. */
  choosing: boolean
  /** The value was activated, to change it. */
  onChoose: () => void
  onSelect: (index: number) => void
}

/**
 * Dialog body for a flavor item; activating its value lists the alternatives. Each
 * view focuses its current value, since switching removes the control that had focus.
 */
export const FlavorDetails = ({ label, value, options, choosing, onChoose, onSelect }: FlavorDetailsProps) =>
  choosing ? (
    <List aria-label={label} disablePadding>
      {options.map((option, position) => {
        const selected = option.title === value
        return (
          <ListItem key={option.index} disablePadding>
            <ListItemButton
              selected={selected}
              aria-current={selected || undefined}
              autoFocus={selected || (value === null && position === 0)}
              onClick={() => onSelect(option.index)}
              sx={{ justifyContent: 'center', textAlign: 'center', borderRadius: 1, overflowWrap: 'anywhere' }}
            >
              {option.title}
            </ListItemButton>
          </ListItem>
        )
      })}
    </List>
  ) : (
    <Button
      variant="outlined"
      fullWidth
      autoFocus
      onClick={onChoose}
      aria-label={`Change ${label} (current: ${value ?? 'none'})`}
      sx={{ fontSize: '1rem', letterSpacing: 0, textTransform: 'none', overflowWrap: 'anywhere' }}
    >
      {value ?? '--'}
    </Button>
  )
