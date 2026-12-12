import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import type { SkillDefinition } from '../domain/types'
import { formatSigned } from './labels'

interface SkillDescriptionDialogProps {
  /** Skill to describe; `null` keeps the dialog closed. */
  skill: SkillDefinition | null
  onClose: () => void
}

/** Compact read-only description. A tap anywhere (dialog or backdrop) closes it. */
export function SkillDescriptionDialog({ skill, onClose }: SkillDescriptionDialogProps) {
  return (
    <Dialog
      open={skill !== null}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="skill-dialog-title"
      aria-describedby="skill-dialog-description"
      slotProps={{
        paper: {
          onClick: onClose,
          sx: { m: 2, border: 1, borderColor: 'divider', backgroundImage: 'none', cursor: 'pointer' },
        },
      }}
    >
      {skill && (
        <>
          <DialogTitle id="skill-dialog-title" sx={{ pb: 0.5, fontWeight: 700 }}>
            {skill.name}
          </DialogTitle>
          <DialogContent>
            <Typography
              variant="overline"
              component="p"
              sx={{ lineHeight: 1.4, fontWeight: 700, color: 'text.secondary', mb: 1 }}
            >
              {skill.rank} · {formatSigned(skill.bonus)} bonus
            </Typography>
            <Typography id="skill-dialog-description" variant="body2">
              {skill.description}
            </Typography>
          </DialogContent>
        </>
      )}
    </Dialog>
  )
}
