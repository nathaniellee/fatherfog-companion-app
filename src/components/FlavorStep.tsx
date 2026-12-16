import { type ReactNode, useId, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Paper from '@mui/material/Paper'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { flavorComplete, flavorEffects } from '../domain/creation'
import {
  CLOAK_COLORS,
  cloakColorEntry,
  getBrooch,
  getCoinStory,
  getTrinket,
} from '../domain/data/flavor'
import type { Character, CloakColor, CoinStoryEntry } from '../domain/types'
import { MIN_TOUCH_TARGET_PX } from '../theme'
import { formatSigned } from './labels'

interface FlavorStepProps {
  character: Character
  onSelectCloak: (color: CloakColor) => void
  onRollCloak: () => void
  onRollBrooch: () => void
  onRollTrinket: () => void
  onRollCoinStory: () => void
  onConfirm: () => void
  onBack: () => void
}

interface FlavorSectionProps {
  title: string
  children: ReactNode
}

function FlavorSection({ title, children }: FlavorSectionProps) {
  const headingId = useId()
  return (
    <Stack component="section" aria-labelledby={headingId} spacing={1.25}>
      <Typography
        id={headingId}
        variant="overline"
        component="h3"
        sx={{ lineHeight: 1.2, fontWeight: 700, color: 'text.secondary' }}
      >
        {title}
      </Typography>
      {children}
    </Stack>
  )
}

const EMPTY_VALUE = '--'

const valueBoxSx = {
  flex: 1,
  minWidth: 0,
  minHeight: MIN_TOUCH_TARGET_PX,
  px: 1.5,
  py: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  textAlign: 'left',
  borderRadius: 2,
  border: 1,
  borderColor: 'divider',
  bgcolor: 'background.default',
  // Shared value typography: every field (button or not) renders identically.
  fontFamily: 'inherit',
  fontSize: '1rem',
  lineHeight: 1.5,
  fontWeight: 700,
  color: 'text.primary',
} as const

interface FieldValueProps {
  value: string | null
}

/** The value text; the `--` placeholder is muted the same way in every field. */
function FieldValue({ value }: FieldValueProps) {
  return value === null ? (
    <Box component="span" sx={{ color: 'text.secondary' }}>
      {EMPTY_VALUE}
    </Box>
  ) : (
    <>{value}</>
  )
}

interface FlavorFieldProps {
  /** The current result, or `null` to show {@link EMPTY_VALUE}. */
  value: string | null
  /** Whether the Roll button is offered (roll-once fields hide it after rolling). */
  canRoll: boolean
  onRoll: () => void
  /** When set, the value box is a button (manual choice — Cloak only). */
  onChoose?: () => void
  /** Accessible name of the value box when it is a button. */
  chooseLabel?: string
  children?: ReactNode
}

/** A flavor table field: value box (`--` until set) with a Roll button beside it. */
function FlavorField({ value, canRoll, onRoll, onChoose, chooseLabel, children }: FlavorFieldProps) {
  return (
    <Stack spacing={0.75} aria-live="polite">
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'stretch' }}>
        {onChoose ? (
          <ButtonBase
            onClick={onChoose}
            aria-label={chooseLabel}
            aria-haspopup="dialog"
            sx={{
              ...valueBoxSx,
              cursor: 'pointer',
              transition: 'border-color 120ms, background-color 120ms',
              '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
              '&.Mui-focusVisible': { borderColor: 'primary.main', outline: 2, outlineColor: 'primary.main' },
            }}
          >
            <FieldValue value={value} />
          </ButtonBase>
        ) : (
          <Box sx={valueBoxSx}>
            <FieldValue value={value} />
          </Box>
        )}
        {canRoll && (
          <Button variant="outlined" size="large" onClick={onRoll} sx={{ flexShrink: 0 }}>
            Roll
          </Button>
        )}
      </Stack>
      {children}
    </Stack>
  )
}

interface CloakDialogProps {
  open: boolean
  value: CloakColor | null
  onSelect: (color: CloakColor) => void
  onClose: () => void
}

/** Manual cloak color choice: picking a color applies it and closes the dialog. */
function CloakDialog({ open, value, onSelect, onClose }: CloakDialogProps) {
  const titleId = useId()
  const name = useId()
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      slotProps={{ paper: { sx: { m: 2, border: 1, borderColor: 'divider', backgroundImage: 'none' } } }}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 700 }}>
        Cloak
      </DialogTitle>
      <DialogContent dividers>
        <RadioGroup
          aria-labelledby={titleId}
          name={name}
          value={value ?? ''}
          onChange={(_, color) => {
            onSelect(color as CloakColor)
            onClose()
          }}
        >
          {CLOAK_COLORS.map(({ title }) => (
            <FormControlLabel
              key={title}
              value={title}
              control={<Radio />}
              label={title}
              sx={{ m: 0, '& .MuiFormControlLabel-label': { fontWeight: 600 } }}
            />
          ))}
        </RadioGroup>
      </DialogContent>
      <DialogActions>
        <Button size="large" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

function coinStoryEffectText(character: Character, story: CoinStoryEntry): string | null {
  const { effect } = story
  const credit = flavorEffects(character).duplicateCreditSkill
  switch (effect.kind) {
    case 'skillPoints':
      return `${formatSigned(effect.amount)} Skill Points`
    case 'grantSkill':
      return credit === effect.skillId
        ? `Your class already grants ${effect.skillId}: +5 Skill Points instead.`
        : `Grants the ${effect.skillId} skill.`
    case 'maxHope':
      return `${formatSigned(effect.delta)} Maximum Hope (Hope ${character.hope.max})`
    case 'none':
      return null
  }
}

/**
 * Cloak, Brooch, Trinket, and Coin Story. The Legacy Artifact UI is withheld for
 * now; its domain support (optional, not required by `flavorComplete`) remains.
 */
export function FlavorStep({
  character,
  onSelectCloak,
  onRollCloak,
  onRollBrooch,
  onRollTrinket,
  onRollCoinStory,
  onConfirm,
  onBack,
}: FlavorStepProps) {
  const [cloakDialogOpen, setCloakDialogOpen] = useState(false)
  const story = character.coinStoryIndex === null ? null : getCoinStory(character.coinStoryIndex)
  const storyEffect = story && coinStoryEffectText(character, story)

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={3}>
        <Typography variant="h6" component="h2">
          Flavor & Coin
        </Typography>

        <FlavorSection title="Cloak">
          <FlavorField
            value={character.cloakColor}
            canRoll
            onRoll={onRollCloak}
            onChoose={() => setCloakDialogOpen(true)}
            chooseLabel={`Choose cloak color (current: ${character.cloakColor ?? 'none'})`}
          >
            {character.cloakColor && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {cloakColorEntry(character.cloakColor).description}
              </Typography>
            )}
          </FlavorField>
          <CloakDialog
            open={cloakDialogOpen}
            value={character.cloakColor}
            onSelect={onSelectCloak}
            onClose={() => setCloakDialogOpen(false)}
          />
        </FlavorSection>

        <FlavorSection title="Brooch">
          <FlavorField
            value={character.broochIndex === null ? null : getBrooch(character.broochIndex).title}
            canRoll={character.broochIndex === null}
            onRoll={onRollBrooch}
          />
        </FlavorSection>

        <FlavorSection title="Trinket">
          <FlavorField
            value={character.trinketIndex === null ? null : getTrinket(character.trinketIndex).title}
            canRoll={character.trinketIndex === null}
            onRoll={onRollTrinket}
          />
        </FlavorSection>

        <FlavorSection title="Coin Story">
          <FlavorField value={story ? `${story.coin} Coin` : null} canRoll={story === null} onRoll={onRollCoinStory}>
            {story && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {story.title}
              </Typography>
            )}
            {storyEffect && (
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                {storyEffect}
              </Typography>
            )}
          </FlavorField>
        </FlavorSection>

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          <Button size="large" onClick={onBack} sx={{ flexShrink: 0 }}>
            Back
          </Button>
          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={!flavorComplete(character)}
            onClick={onConfirm}
          >
            Confirm
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
