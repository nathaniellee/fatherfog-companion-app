import { type KeyboardEvent, useId, useRef } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { getClass } from '../domain/data/classes'
import { formatRucksackManifest } from '../domain/data/rucksacks'
import type { Character, RucksackId } from '../domain/types'
import { MIN_TOUCH_TARGET_PX } from '../theme'

interface EquipmentStepProps {
  /** Character with a class applied; its `rucksackId` drives the selected card. */
  character: Character
  /** Applies the rucksack to the character (rolling its dice quantities). */
  onSelectRucksack: (rucksackId: RucksackId) => void
  onConfirm: () => void
  onBack: () => void
}

/** Step 7: pick one of the class's three rucksacks from a single-column radio list. */
export function EquipmentStep({ character, onSelectRucksack, onConfirm, onBack }: EquipmentStepProps) {
  const rucksackIds = character.classId ? getClass(character.classId).eligibleRucksacks : []
  const selected = character.rucksackId
  const cardRefs = useRef<Partial<Record<RucksackId, HTMLButtonElement | null>>>({})
  const idPrefix = useId()
  const titleId = `${idPrefix}-title`

  const select = (rucksackId: RucksackId) => {
    if (rucksackId !== selected) onSelectRucksack(rucksackId)
  }

  // Arrow keys move selection within the radio group (WAI-ARIA radio pattern).
  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (delta === undefined) return
    event.preventDefault()
    const next = rucksackIds[(index + delta + rucksackIds.length) % rucksackIds.length]
    select(next)
    cardRefs.current[next]?.focus()
  }

  // Only the selected card (or the first, if none) is in the tab order.
  const tabStop = selected ?? rucksackIds[0]
  const granted = character.inventory.filter((item) => item.source === 'rucksack')

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h6" component="h2" id={titleId}>
            Choose your Rucksack
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Dice quantities are rolled when you pick a rucksack.
          </Typography>
        </Stack>

        <Stack role="radiogroup" aria-labelledby={titleId} spacing={1.5}>
          {rucksackIds.map((rucksackId, index) => {
            const checked = selected === rucksackId
            const nameId = `${idPrefix}-${rucksackId}-name`
            const detailsId = `${idPrefix}-${rucksackId}-details`
            return (
              <ButtonBase
                key={rucksackId}
                ref={(el) => {
                  cardRefs.current[rucksackId] = el
                }}
                role="radio"
                aria-checked={checked}
                aria-labelledby={nameId}
                aria-describedby={detailsId}
                tabIndex={rucksackId === tabStop ? 0 : -1}
                onClick={() => select(rucksackId)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  width: '100%',
                  minWidth: 0,
                  minHeight: MIN_TOUCH_TARGET_PX,
                  p: 1.5,
                  borderRadius: 2,
                  border: 2,
                  borderColor: checked ? 'primary.main' : 'divider',
                  bgcolor: checked ? 'rgba(201, 212, 197, 0.08)' : 'background.default',
                  transition: 'border-color 150ms, background-color 150ms',
                  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: 2 },
                }}
              >
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 0.75 }}>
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
                  <Typography id={nameId} component="h3" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                    {rucksackId}
                  </Typography>
                </Stack>

                <Typography
                  id={detailsId}
                  variant="body2"
                  sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}
                >
                  {formatRucksackManifest(rucksackId)}
                </Typography>
              </ButtonBase>
            )
          })}
        </Stack>

        {selected && (
          <Box aria-live="polite" aria-label="Rolled gear">
            <Typography variant="subtitle2" component="h3" sx={{ mb: 0.5 }}>
              You carry
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
              {granted.map((item) => (
                <Typography component="li" variant="body2" key={item.instanceId} sx={{ overflowWrap: 'anywhere' }}>
                  {item.customName ?? item.name}
                  {item.quantity > 1 && ` ×${item.quantity}`}
                  {item.notes && ` (${item.notes})`}
                </Typography>
              ))}
              <Typography component="li" variant="body2">
                Rations: {character.rations}
              </Typography>
            </Box>
          </Box>
        )}

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          <Button size="large" onClick={onBack} sx={{ flexShrink: 0 }}>
            Back
          </Button>
          <Button variant="contained" size="large" fullWidth disabled={selected === null} onClick={onConfirm}>
            Confirm
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
