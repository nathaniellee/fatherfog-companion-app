import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import type { RollModifier } from '../domain/types'
import { AttributeBadge } from './AttributeBadge'
import { formatSigned } from './labels'

/** A value the roll can target (a Stat, a Save, current Hope…). */
export interface RollTargetOption {
  id: string
  label: string
  value: number
}

/** An owned skill the player may add to the roll. */
export interface RollSkillOption {
  id: string
  label: string
  bonus: number
}

export interface RollSelection {
  targetId: string
  /** `null` when no skill is applied. */
  skillId: string | null
  modifier: RollModifier
}

export interface RollDialogProps {
  open: boolean
  title: string
  /** A single target is shown as a read-only badge (e.g. Body for Death Saves). */
  targets: readonly RollTargetOption[]
  defaultTargetId: string
  /** Omit to hide the skills section entirely. */
  skills?: readonly RollSkillOption[]
  onRoll: (selection: RollSelection) => void
  onClose: () => void
}

/**
 * Shared Stat / Save / Death roll dialog (docs/SPEC.md §6): pick exactly one target,
 * optionally one skill and advantage or disadvantage, then Roll or go Back.
 * Selections reset each time the dialog opens.
 */
export function RollDialog({ open, title, onClose, ...rest }: RollDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="roll-dialog-title"
      slotProps={{ paper: { sx: { m: 2, border: 1, borderColor: 'divider', backgroundImage: 'none' } } }}
    >
      <DialogTitle id="roll-dialog-title" sx={{ fontWeight: 700 }}>
        {title}
      </DialogTitle>
      {/* Mounted only while open, so its selections start fresh each time. */}
      {open && <RollDialogBody onClose={onClose} {...rest} />}
    </Dialog>
  )
}

const SECTION_LABEL_SX = { lineHeight: 1.2, fontWeight: 700, color: 'text.secondary' } as const

function RollDialogBody({
  targets,
  defaultTargetId,
  skills,
  onRoll,
  onClose,
}: Omit<RollDialogProps, 'open' | 'title'>) {
  const [targetId, setTargetId] = useState(defaultTargetId)
  const [skillId, setSkillId] = useState<string | null>(null)
  const [modifier, setModifier] = useState<RollModifier>('none')

  return (
    <>
      <DialogContent>
        <Stack spacing={3}>
          <Stack spacing={1}>
            <Typography id="roll-target-label" variant="overline" component="h3" sx={SECTION_LABEL_SX}>
              Roll against
            </Typography>
            {targets.length === 1 ? (
              // Nothing to choose between, so the badge is read-only.
              <Box sx={{ display: 'flex', py: 1 }}>
                <AttributeBadge label={targets[0].label} value={targets[0].value} />
              </Box>
            ) : (
              <Box
                role="radiogroup"
                aria-labelledby="roll-target-label"
                sx={{
                  display: 'grid',
                  // Four badges don't fit across a phone, so they wrap to 2×2.
                  gridTemplateColumns: `repeat(${targets.length > 3 ? 2 : targets.length}, 1fr)`,
                  gap: 1,
                }}
              >
                {targets.map((target) => {
                  const selected = target.id === targetId
                  return (
                    <ButtonBase
                      key={target.id}
                      role="radio"
                      aria-checked={selected}
                      aria-label={`${target.label} ${target.value}`}
                      onClick={() => setTargetId(target.id)}
                      sx={{ borderRadius: 2, py: 1 }}
                    >
                      <AttributeBadge label={target.label} value={target.value} selected={selected} />
                    </ButtonBase>
                  )
                })}
              </Box>
            )}
          </Stack>

          {skills && (
            <Stack spacing={1}>
              <Typography id="roll-skill-label" variant="overline" component="h3" sx={SECTION_LABEL_SX}>
                Skill (optional)
              </Typography>
              {skills.length === 0 ? (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  No skills owned.
                </Typography>
              ) : (
                <ToggleButtonGroup
                  orientation="vertical"
                  exclusive
                  fullWidth
                  value={skillId}
                  onChange={(_, next: string | null) => setSkillId(next)}
                  aria-labelledby="roll-skill-label"
                >
                  {skills.map((skill) => (
                    <ToggleButton
                      key={skill.id}
                      value={skill.id}
                      sx={{ justifyContent: 'space-between', textTransform: 'none', letterSpacing: 0 }}
                    >
                      <span>{skill.label}</span>
                      <span>{formatSigned(skill.bonus)}</span>
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              )}
            </Stack>
          )}

          <ToggleButtonGroup
            exclusive
            fullWidth
            value={modifier === 'none' ? null : modifier}
            onChange={(_, next: RollModifier | null) => setModifier(next ?? 'none')}
            aria-label="Advantage or disadvantage"
            sx={{ '& .MuiToggleButton-root': { letterSpacing: '0.02em', whiteSpace: 'nowrap', px: 1 } }}
          >
            <ToggleButton value="advantage">Advantage</ToggleButton>
            <ToggleButton value="disadvantage">Disadvantage</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button onClick={onClose}>Back</Button>
        <Button variant="contained" onClick={() => onRoll({ targetId, skillId, modifier })}>
          Roll
        </Button>
      </DialogActions>
    </>
  )
}
