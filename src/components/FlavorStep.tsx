import { type ReactNode, useId } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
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

interface RolledResultProps {
  rolled: boolean
  title: string | null
  onRoll: () => void
  children?: ReactNode
}

/** A roll-once table result: a Roll button until rolled, then the result only. */
function RolledResult({ rolled, title, onRoll, children }: RolledResultProps) {
  return (
    <Box aria-live="polite">
      {rolled ? (
        <Stack spacing={0.5}>
          <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
          {children}
        </Stack>
      ) : (
        <Button variant="outlined" size="large" fullWidth onClick={onRoll}>
          Roll
        </Button>
      )}
    </Box>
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
  const cloakName = useId()
  const story = character.coinStoryIndex === null ? null : getCoinStory(character.coinStoryIndex)
  const storyEffect = story && coinStoryEffectText(character, story)

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={3}>
        <Typography variant="h6" component="h2">
          Flavor & Coin
        </Typography>

        <FlavorSection title="Cloak Color">
          <RadioGroup
            aria-label="Cloak color"
            name={cloakName}
            value={character.cloakColor ?? ''}
            onChange={(_, value) => onSelectCloak(value as CloakColor)}
            sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}
          >
            {CLOAK_COLORS.map(({ title }) => (
              <FormControlLabel
                key={title}
                value={title}
                control={<Radio />}
                label={title}
                sx={{
                  m: 0,
                  pr: 1.5,
                  borderRadius: 2,
                  border: 1,
                  borderColor: character.cloakColor === title ? 'primary.main' : 'divider',
                  bgcolor: 'background.default',
                  '& .MuiFormControlLabel-label': { fontWeight: 600 },
                }}
              />
            ))}
          </RadioGroup>
          {character.cloakColor && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }} aria-live="polite">
              {cloakColorEntry(character.cloakColor).description}
            </Typography>
          )}
          <Button variant="outlined" size="large" fullWidth onClick={onRollCloak}>
            Roll
          </Button>
        </FlavorSection>

        <FlavorSection title="Brooch">
          <RolledResult
            rolled={character.broochIndex !== null}
            title={character.broochIndex === null ? null : getBrooch(character.broochIndex).title}
            onRoll={onRollBrooch}
          />
        </FlavorSection>

        <FlavorSection title="Trinket">
          <RolledResult
            rolled={character.trinketIndex !== null}
            title={character.trinketIndex === null ? null : getTrinket(character.trinketIndex).title}
            onRoll={onRollTrinket}
          />
        </FlavorSection>

        <FlavorSection title="Coin Story">
          <RolledResult rolled={story !== null} title={story ? `${story.coin} Coin` : null} onRoll={onRollCoinStory}>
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
          </RolledResult>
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
