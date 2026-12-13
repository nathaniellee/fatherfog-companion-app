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
  getLegacyArtifact,
  getTrinket,
} from '../domain/data/flavor'
import type { Character, CloakColor, CoinStoryEntry, LegacyArtifactEntry } from '../domain/types'
import { formatSigned } from './labels'

export const LEGACY_OPT_IN_LABEL = 'Eligible for Starting Legacy Artifact (First Character / Guide Grant)'
export const REVEAL_LABEL = 'Tap to Reveal (Secret)'

interface FlavorStepProps {
  character: Character
  onSelectCloak: (color: CloakColor) => void
  onRollCloak: () => void
  onRollBrooch: () => void
  onRollTrinket: () => void
  onRollCoinStory: () => void
  onRollLegacyArtifact: () => void
  onSetLegacyRevealed: (revealed: boolean) => void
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
  index: number | null
  title: string | null
  emptyText: string
  rollLabel: string
  onRoll: () => void
  children?: ReactNode
}

/** A roll-once table result: a prompt and Roll button until rolled, then the result only. */
function RolledResult({ index, title, emptyText, rollLabel, onRoll, children }: RolledResultProps) {
  return (
    <>
      <Box aria-live="polite">
        {index === null ? (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {emptyText}
          </Typography>
        ) : (
          <Stack spacing={0.5}>
            <Typography sx={{ fontWeight: 700 }}>
              {index}. {title}
            </Typography>
            {children}
          </Stack>
        )}
      </Box>
      {index === null && (
        <Button variant="outlined" size="large" fullWidth onClick={onRoll}>
          {rollLabel}
        </Button>
      )}
    </>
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

function legacyEffectText(artifact: LegacyArtifactEntry): string | null {
  const { effect } = artifact
  switch (effect.kind) {
    case 'grantSkill':
      return `Grants the ${effect.skillId} skill.`
    case 'defense':
      return `${formatSigned(effect.amount)} Defense`
    case 'maxHope':
      return `${formatSigned(effect.delta)} Maximum Hope`
    case 'none':
      return null
  }
}

/** Cloak, Brooch, Trinket, Coin Story, and the opt-in secret Legacy Artifact. */
export function FlavorStep({
  character,
  onSelectCloak,
  onRollCloak,
  onRollBrooch,
  onRollTrinket,
  onRollCoinStory,
  onRollLegacyArtifact,
  onSetLegacyRevealed,
  onConfirm,
  onBack,
}: FlavorStepProps) {
  const cloakName = useId()
  const story = character.coinStoryIndex === null ? null : getCoinStory(character.coinStoryIndex)
  const storyEffect = story && coinStoryEffectText(character, story)
  const legacy = character.legacyArtifact
  const artifact = legacy ? getLegacyArtifact(legacy.index) : null
  const artifactEffect = artifact && legacyEffectText(artifact)

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h6" component="h2">
            Flavor & Coin
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Choose or roll your cloak, then roll for your brooch, trinket, and Coin Story. Each
            d100 roll is final.
          </Typography>
        </Stack>

        <FlavorSection title="Cloak Color (d10)">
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
            Roll d10
          </Button>
        </FlavorSection>

        <FlavorSection title="Brooch (d100)">
          <RolledResult
            index={character.broochIndex}
            title={character.broochIndex === null ? null : getBrooch(character.broochIndex).title}
            emptyText="Brooches are rolled, never chosen."
            rollLabel="Roll d100"
            onRoll={onRollBrooch}
          />
        </FlavorSection>

        <FlavorSection title="Trinket (d100)">
          <RolledResult
            index={character.trinketIndex}
            title={character.trinketIndex === null ? null : getTrinket(character.trinketIndex).title}
            emptyText="Trinkets are rolled, never chosen."
            rollLabel="Roll d100"
            onRoll={onRollTrinket}
          />
        </FlavorSection>

        <FlavorSection title="Coin Story (d100)">
          <RolledResult
            index={character.coinStoryIndex}
            title={story ? `${story.coin} Coin` : null}
            emptyText="Your Coin Story sets your starting Coin and may grant a skill."
            rollLabel="Roll d100"
            onRoll={onRollCoinStory}
          >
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

        <FlavorSection title="Legacy Artifact (optional)">
          {!legacy || !artifact ? (
            <Button variant="outlined" size="large" fullWidth onClick={onRollLegacyArtifact}>
              {LEGACY_OPT_IN_LABEL}
            </Button>
          ) : (
            <Stack spacing={1.25}>
              {legacy.revealed ? (
                <Stack spacing={0.5} aria-live="polite">
                  <Typography sx={{ fontWeight: 700 }}>
                    {artifact.index}. {artifact.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {artifact.description}
                  </Typography>
                  {artifactEffect && (
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                      {artifactEffect}
                    </Typography>
                  )}
                </Stack>
              ) : (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Your Legacy Artifact is hidden from onlookers.
                </Typography>
              )}
              <Button
                variant={legacy.revealed ? 'text' : 'contained'}
                size="large"
                fullWidth
                aria-pressed={legacy.revealed}
                onClick={() => onSetLegacyRevealed(!legacy.revealed)}
              >
                {legacy.revealed ? 'Hide (Secret)' : REVEAL_LABEL}
              </Button>
            </Stack>
          )}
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
