import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { BADGE_SIZE_PX, INLINE_ENTRY_SURFACE_SX, VALUE_FONT_PX } from '../theme'
import { EquipmentDetailDialog } from './EquipmentDetailDialog'
import { LabeledText } from './LabeledText'
import { NumberEntry } from './NumberEntry'

interface EquipmentItemDialogProps {
  name: string
  /** A placeholder is shown when it is missing or empty. */
  description?: string
  quantity?: number
  /** Receives any whole number typed; the caller applies the item's bounds. */
  onEditQuantity: (quantity: number) => void
  open: boolean
  onClose: () => void
}

/** `Equipment Details` of any standard item: its name, description and editable quantity (docs/SPEC.md §7). */
export const EquipmentItemDialog = ({
  name,
  description,
  quantity = 1,
  onEditQuantity,
  open,
  onClose,
}: EquipmentItemDialogProps) => (
  <EquipmentDetailDialog title="Equipment Details" open={open} onClose={onClose}>
    <Stack spacing={2}>
      <Stack spacing={2} sx={{ textAlign: 'left' }}>
        <LabeledText label="Name" value={name} />
        <LabeledText label="Description" value={description || '--'} />
      </Stack>
      <Stack spacing={1} sx={{ alignItems: 'center' }}>
        <Box
          sx={{
            width: BADGE_SIZE_PX,
            height: BADGE_SIZE_PX,
            display: 'flex',
            flexDirection: 'column', // Lets the input fill the full tap height.
            justifyContent: 'center',
            borderRadius: '50%',
            border: 3,
            borderColor: 'primary.main',
            bgcolor: 'background.default',
            overflow: 'hidden',
            ...INLINE_ENTRY_SURFACE_SX,
          }}
        >
          <NumberEntry label="Quantity" value={quantity} onCommit={onEditQuantity} sx={{ fontSize: VALUE_FONT_PX }} />
        </Box>
        {/* Styled like an `AttributeBadge` label. Hidden because the input carries the same label. */}
        <Typography
          aria-hidden
          variant="overline"
          sx={{ lineHeight: 1.2, fontWeight: 700, color: 'text.secondary' }}
        >
          Quantity
        </Typography>
      </Stack>
    </Stack>
  </EquipmentDetailDialog>
)
