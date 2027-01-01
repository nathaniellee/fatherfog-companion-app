import { type ReactNode, useId } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import type { TableEntry } from '../domain/types'

interface EquipmentDetailDialogProps {
  /** The entry's category, e.g. `Cloak`. */
  title: string
  /** The entry's main content; a placeholder is shown when it is not set. */
  value: string | null
  /** Every value the entry can be changed to. */
  options: readonly TableEntry[]
  /** Shows the options in place of the value. */
  choosing: boolean
  /** The value was activated, to change it. */
  onChoose: () => void
  onSelect: (index: number) => void
  open: boolean
  onClose: () => void
  /** Further details shown below the value, for equipment that has them. */
  children?: ReactNode
}

/** Details of an equipment entry; activating its value lists the alternatives (docs/SPEC.md §7). */
export const EquipmentDetailDialog = ({
  title,
  value,
  options,
  choosing,
  onChoose,
  onSelect,
  open,
  onClose,
  children,
}: EquipmentDetailDialogProps) => {
  const titleId = useId()
  const contentId = useId()

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      // The full list would be far too long as a description.
      aria-describedby={choosing ? undefined : contentId}
      slotProps={{
        paper: { sx: { m: 2, border: 1, borderColor: 'divider', backgroundImage: 'none', textAlign: 'center' } },
      }}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 700, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>
        {title}
      </DialogTitle>
      <Divider />
      <DialogContent id={contentId}>
        {/* Each view focuses its current value, since switching removes the control that had focus. */}
        {choosing ? (
          <List aria-labelledby={titleId} disablePadding>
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
          <>
            <Button
              variant="outlined"
              fullWidth
              autoFocus
              onClick={onChoose}
              aria-label={`Change ${title} (current: ${value ?? 'none'})`}
              sx={{ fontSize: '1rem', letterSpacing: 0, textTransform: 'none', overflowWrap: 'anywhere' }}
            >
              {value ?? '--'}
            </Button>
            {children}
          </>
        )}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ justifyContent: 'center' }}>
        <Button onClick={onClose}>Back</Button>
      </DialogActions>
    </Dialog>
  )
}
