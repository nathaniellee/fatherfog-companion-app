import { type KeyboardEvent, useId, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { CLASS_IDS, CLASSES, classModifierEntries } from '../domain/data/classes'
import type { ClassId } from '../domain/types'
import { SAVE_LABELS, STAT_LABELS, formatSigned } from './labels'

interface ClassSelectStepProps {
  /** Class already applied to the character, if any (pre-selects the card). */
  initialClassId: ClassId | null
  onConfirm: (classId: ClassId) => void
  onBack: () => void
}

/** Step 3: pick one of the four classes from a 2×2 radio grid. */
export function ClassSelectStep({ initialClassId, onConfirm, onBack }: ClassSelectStepProps) {
  const [selected, setSelected] = useState<ClassId | null>(initialClassId)
  const cardRefs = useRef<Partial<Record<ClassId, HTMLButtonElement | null>>>({})
  const idPrefix = useId()

  // Arrow keys move selection within the radio group (WAI-ARIA radio pattern).
  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (delta === undefined) return
    event.preventDefault()
    const next = CLASS_IDS[(index + delta + CLASS_IDS.length) % CLASS_IDS.length]
    setSelected(next)
    cardRefs.current[next]?.focus()
  }

  // Only the selected card (or the first, if none) is in the tab order.
  const tabStop = selected ?? CLASS_IDS[0]

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h6" component="h2" id="class-step-title">
            Select your Class
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Modifiers apply to the Stats and Saves you just rolled.
          </Typography>
        </Stack>

        <Box
          role="radiogroup"
          aria-labelledby="class-step-title"
          sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}
        >
          {CLASS_IDS.map((classId, index) => {
            const cls = CLASSES[classId]
            const checked = selected === classId
            const nameId = `${idPrefix}-${classId}-name`
            const detailsId = `${idPrefix}-${classId}-details`
            return (
              <ButtonBase
                key={classId}
                ref={(el) => {
                  cardRefs.current[classId] = el
                }}
                role="radio"
                aria-checked={checked}
                aria-labelledby={nameId}
                aria-describedby={detailsId}
                tabIndex={classId === tabStop ? 0 : -1}
                onClick={() => setSelected(classId)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  p: 1.5,
                  borderRadius: 2,
                  border: 2,
                  borderColor: checked ? 'primary.main' : 'divider',
                  bgcolor: checked ? 'rgba(201, 212, 197, 0.08)' : 'background.default',
                  transition: 'border-color 150ms, background-color 150ms',
                  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: 2 },
                }}
              >
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 1 }}>
                  <Box
                    aria-hidden
                    sx={{
                      width: 18,
                      height: 18,
                      flexShrink: 0,
                      borderRadius: '50%',
                      border: 2,
                      borderColor: checked ? 'primary.main' : 'text.secondary',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {checked && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />}
                  </Box>
                  <Typography id={nameId} sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                    {cls.name.replace(/^The /, '')}
                  </Typography>
                </Stack>

                <Box component="ul" id={detailsId} sx={{ listStyle: 'none', m: 0, p: 0, flex: 1 }}>
                  {classModifierEntries(cls).map((entry) => (
                    <Typography
                      component="li"
                      variant="body2"
                      key={`${entry.kind}-${entry.key}`}
                      sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
                    >
                      <span>{entry.kind === 'stat' ? STAT_LABELS[entry.key] : SAVE_LABELS[entry.key]}</span>
                      <Box
                        component="span"
                        sx={{ fontWeight: 700, color: entry.value < 0 ? 'error.light' : 'text.primary' }}
                      >
                        {formatSigned(entry.value)}
                      </Box>
                    </Typography>
                  ))}
                </Box>

                <Typography
                  variant="caption"
                  sx={{ mt: 1, pt: 1, borderTop: 1, borderColor: 'divider', color: 'text.secondary' }}
                >
                  <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {cls.startingSkillPoints}
                  </Box>{' '}
                  Skill Points
                </Typography>
              </ButtonBase>
            )
          })}
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          <Button size="large" onClick={onBack} sx={{ flexShrink: 0 }}>
            Back
          </Button>
          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={selected === null}
            onClick={() => selected && onConfirm(selected)}
          >
            Confirm
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
