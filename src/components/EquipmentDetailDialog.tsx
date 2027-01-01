import { type ReactNode, useId } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'

interface EquipmentDetailDialogProps {
  /** The entry's category, e.g. `Cloak`. */
  title: string
  /** The entry's main content; a placeholder is shown when it is not set. */
  value: string | null
  open: boolean
  onClose: () => void
  /** Further details shown below the value, for equipment that has them. */
  children?: ReactNode
}

/** Read-only details of an equipment entry (docs/SPEC.md §7). */
export const EquipmentDetailDialog = ({ title, value, open, onClose, children }: EquipmentDetailDialogProps) => {
  const titleId = useId()
  const contentId = useId()

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={contentId}
      slotProps={{
        paper: { sx: { m: 2, border: 1, borderColor: 'divider', backgroundImage: 'none', textAlign: 'center' } },
      }}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 700, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>
        {title}
      </DialogTitle>
      <Divider />
      <DialogContent id={contentId}>
        <Typography sx={{ overflowWrap: 'anywhere' }}>{value ?? '--'}</Typography>
        {children}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ justifyContent: 'center' }}>
        <Button onClick={onClose}>Back</Button>
      </DialogActions>
    </Dialog>
  )
}
