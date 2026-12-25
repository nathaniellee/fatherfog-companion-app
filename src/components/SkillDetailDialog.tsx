import { useId } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import { getSkill } from '../domain/data/skills'
import type { OwnedSkill } from '../domain/types'
import { SKILL_RANK_LABELS, ownedSkillLabel } from './labels'

interface SkillDetailDialogProps {
  skill: OwnedSkill
  open: boolean
  onClose: () => void
}

/** Read-only details of an owned skill (docs/SPEC.md §7). */
export const SkillDetailDialog = ({ skill, open, onClose }: SkillDetailDialogProps) => {
  const titleId = useId()
  const descriptionId = useId()
  const { rank, description } = getSkill(skill.skillId)

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      slotProps={{
        paper: { sx: { m: 2, border: 1, borderColor: 'divider', backgroundImage: 'none', textAlign: 'center' } },
      }}
    >
      <DialogTitle
        id={titleId}
        sx={{ pb: 0.5, fontWeight: 700, textTransform: 'uppercase', overflowWrap: 'anywhere' }}
      >
        {ownedSkillLabel(skill)}
      </DialogTitle>
      <Typography sx={{ px: 3, pb: 2, color: 'text.secondary' }}>{SKILL_RANK_LABELS[rank]}</Typography>
      <Divider />
      <DialogContent>
        <Typography id={descriptionId}>{description}</Typography>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ justifyContent: 'center' }}>
        <Button onClick={onClose}>Back</Button>
      </DialogActions>
    </Dialog>
  )
}
