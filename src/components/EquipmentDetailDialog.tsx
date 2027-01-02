import { type ReactNode, useId } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'

interface EquipmentDetailDialogProps {
  /** The entry's category, e.g. `Cloak`. */
  title: string
  /** Uses the content as the dialog's accessible description. Leave off for long or interactive content. */
  describedByContent?: boolean
  open: boolean
  onClose: () => void
  /** The details, which differ per kind of equipment. */
  children: ReactNode
}

/** Shell for the details of any equipment entry: its title, details and Back (docs/SPEC.md §7). */
export const EquipmentDetailDialog = ({
  title,
  describedByContent = false,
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
      aria-describedby={describedByContent ? contentId : undefined}
      slotProps={{
        paper: { sx: { m: 2, border: 1, borderColor: 'divider', backgroundImage: 'none', textAlign: 'center' } },
      }}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 700, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>
        {title}
      </DialogTitle>
      <Divider />
      <DialogContent id={contentId}>{children}</DialogContent>
      <Divider />
      <DialogActions sx={{ justifyContent: 'center' }}>
        <Button onClick={onClose}>Back</Button>
      </DialogActions>
    </Dialog>
  )
}
