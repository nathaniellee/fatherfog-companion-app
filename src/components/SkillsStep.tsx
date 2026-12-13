import { useId, useState } from 'react'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormLabel from '@mui/material/FormLabel'
import Paper from '@mui/material/Paper'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { flavorEffects } from '../domain/creation'
import { getClass } from '../domain/data/classes'
import {
  SKILL_COST,
  availableSkillPoints,
  classSkillChoicesComplete,
  classSkillSelections,
  grantedSkillIds,
  purchasedSkills,
} from '../domain/skillTree'
import type { Character, SkillId } from '../domain/types'
import { BuySkillsView } from './BuySkillsView'
import { SkillChipList, SkillPointsBadge } from './SkillBits'

interface SkillsStepProps {
  /** Must have a class selected. */
  character: Character
  onSelectChoice: (choiceIndex: number, skillId: SkillId) => void
  onToggleSkill: (skillId: SkillId) => void
  onConfirm: () => void
  onBack: () => void
}

/** Starting skills: fixed class skills, binary class choices, and the Buy Skills slide-out. */
export function SkillsStep({ character, onSelectChoice, onToggleSkill, onConfirm, onBack }: SkillsStepProps) {
  const [buyOpen, setBuyOpen] = useState(false)
  const idPrefix = useId()
  const cls = character.classId ? getClass(character.classId) : null
  if (!cls) return null

  const selections = classSkillSelections(character)
  const purchased = purchasedSkills(character).map((s) => s.skillId)
  const granted = grantedSkillIds(character)
  const { skillPointBonus, duplicateCreditSkill } = flavorEffects(character)

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h6" component="h2">
            Skills
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Your class grants starting skills. Spend Skill Points to learn more.
          </Typography>
        </Stack>

        <SkillPointsBadge available={availableSkillPoints(character)} total={character.skillPoints} />

        {skillPointBonus > 0 && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Includes +{skillPointBonus} from your Coin Story
            {duplicateCreditSkill &&
              ` (your class already grants ${duplicateCreditSkill}, credited as ${SKILL_COST} Skill Points)`}
            .
          </Typography>
        )}

        {granted.length > 0 && (
          <SkillChipList
            label="Coin Story & Legacy Skills"
            skills={granted}
            emptyText=""
          />
        )}

        <SkillChipList
          label={`${cls.name.replace(/^The /, '')} Skills`}
          skills={cls.fixedSkills}
          emptyText="No automatic skills — choose below."
        />

        {cls.skillChoices.map((choice, index) => {
          const labelId = `${idPrefix}-choice-${index}`
          return (
            <FormControl key={index} component="fieldset">
              <FormLabel
                id={labelId}
                component="legend"
                sx={{ typography: 'overline', lineHeight: 1.2, fontWeight: 700, mb: 0.5 }}
              >
                Choose one
              </FormLabel>
              <RadioGroup
                row
                aria-labelledby={labelId}
                name={`${idPrefix}-choice-${index}`}
                value={selections[index] ?? ''}
                onChange={(_, value) => onSelectChoice(index, value as SkillId)}
                sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}
              >
                {choice.options.map((option) => (
                  <FormControlLabel
                    key={option}
                    value={option}
                    control={<Radio />}
                    label={option}
                    sx={{
                      m: 0,
                      pr: 1.5,
                      borderRadius: 2,
                      border: 1,
                      borderColor: selections[index] === option ? 'primary.main' : 'divider',
                      bgcolor: 'background.default',
                      '& .MuiFormControlLabel-label': { fontWeight: 600 },
                    }}
                  />
                ))}
              </RadioGroup>
            </FormControl>
          )
        })}

        <SkillChipList label="Purchased Skills" skills={purchased} emptyText="None yet." />

        <Button variant="outlined" size="large" fullWidth onClick={() => setBuyOpen(true)}>
          Buy Skills
        </Button>

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          <Button size="large" onClick={onBack} sx={{ flexShrink: 0 }}>
            Back
          </Button>
          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={!classSkillChoicesComplete(character)}
            onClick={onConfirm}
          >
            Confirm
          </Button>
        </Stack>
      </Stack>

      <BuySkillsView
        open={buyOpen}
        character={character}
        onToggleSkill={onToggleSkill}
        onClose={() => setBuyOpen(false)}
      />
    </Paper>
  )
}
