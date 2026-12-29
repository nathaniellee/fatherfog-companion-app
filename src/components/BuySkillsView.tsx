import { useId, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Drawer from '@mui/material/Drawer'
import FormControlLabel from '@mui/material/FormControlLabel'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { SKILLS, SKILL_BONUS_BY_RANK, SKILL_IDS, getSkill } from '../domain/data/skills'
import {
  SKILL_COST,
  availableSkillPoints,
  classSkillIds,
  purchaseBlocker,
  skillOwnership,
} from '../domain/skillTree'
import type { Character, SkillDefinition, SkillId, SkillRank } from '../domain/types'
import { TRACKER_MAX_WIDTH_PX } from '../theme'
import { SkillChipList, SkillPointsBadge } from './SkillBits'
import { SkillDescriptionDialog } from './SkillDescriptionDialog'
import { formatSigned } from './labels'
import { NO_TOUCH_CALLOUT_SX, useLongPress } from './useLongPress'

const TIERS: readonly SkillRank[] = ['common', 'expert', 'master']

const TIER_SKILLS: Readonly<Record<SkillRank, readonly SkillId[]>> = {
  common: SKILL_IDS.filter((id) => SKILLS[id].rank === 'common'),
  expert: SKILL_IDS.filter((id) => SKILLS[id].rank === 'expert'),
  master: SKILL_IDS.filter((id) => SKILLS[id].rank === 'master'),
}

interface SkillRowProps {
  skill: SkillDefinition
  checked: boolean
  disabled: boolean
  onToggle: () => void
  onShowDescription: () => void
}

/** One checkbox row. Tap toggles; press-and-hold opens the description instead. */
function SkillRow({ skill, checked, disabled, onToggle, onShowDescription }: SkillRowProps) {
  const { handlers, consumeLongPress } = useLongPress(onShowDescription)
  const descriptionId = useId()

  return (
    <Box {...handlers} sx={{ ...NO_TOUCH_CALLOUT_SX, minWidth: 0 }}>
      <FormControlLabel
        disabled={disabled}
        control={
          <Checkbox
            checked={checked}
            onChange={() => {
              if (!consumeLongPress() && !disabled) onToggle()
            }}
            slotProps={{ input: { 'aria-describedby': descriptionId } }}
          />
        }
        label={
          <Box component="span" sx={{ display: 'block', py: 0.5 }}>
            <Box component="span" sx={{ display: 'block', fontWeight: 600, lineHeight: 1.25 }}>
              {skill.name}
            </Box>
            {skill.prerequisites.length > 0 && (
              <Box component="span" sx={{ display: 'block', fontSize: 12, color: 'text.secondary' }}>
                Requires {skill.prerequisites.join(' or ')}
              </Box>
            )}
            <Box component="span" id={descriptionId} sx={visuallyHidden}>
              {skill.description}
            </Box>
          </Box>
        }
        sx={{
          ...NO_TOUCH_CALLOUT_SX,
          m: 0,
          width: '100%',
          minHeight: 48,
          alignItems: 'center',
          borderRadius: 2,
          pr: 1,
          '& .MuiFormControlLabel-label.Mui-disabled': { color: 'text.disabled' },
        }}
      />
    </Box>
  )
}

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const

interface BuySkillsViewProps {
  open: boolean
  character: Character
  onToggleSkill: (skillId: SkillId) => void
  onClose: () => void
}

/** Full-height slide-in for spending Skill Points; the sticky header keeps the balance in view. */
export function BuySkillsView({ open, character, onToggleSkill, onClose }: BuySkillsViewProps) {
  const [describing, setDescribing] = useState<SkillId | null>(null)
  const available = availableSkillPoints(character)
  const titleId = useId()

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          'aria-labelledby': titleId,
          sx: { width: '100%', bgcolor: 'background.default', backgroundImage: 'none' },
        },
      }}
    >
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          bgcolor: 'background.default',
          borderBottom: 1,
          borderColor: 'divider',
          px: 2,
          py: 1,
        }}
      >
        <Stack
          direction="row"
          sx={{ alignItems: 'center', gap: 1.5, maxWidth: TRACKER_MAX_WIDTH_PX, mx: 'auto' }}
        >
          <Button size="large" onClick={onClose} sx={{ flexShrink: 0 }}>
            Back
          </Button>
          <Typography variant="h6" component="h2" id={titleId} sx={{ lineHeight: 1.2 }}>
            Buy Skills
          </Typography>
          <Box sx={{ ml: 'auto', flexShrink: 0 }}>
            <SkillPointsBadge compact available={available} total={character.skillPoints} />
          </Box>
        </Stack>
      </Box>

      <Stack spacing={2} sx={{ px: 2, py: 3, width: '100%', maxWidth: TRACKER_MAX_WIDTH_PX, mx: 'auto' }}>
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Stack spacing={2}>
            <SkillChipList
              label="Class Skills"
              skills={classSkillIds(character)}
              emptyText="No class skills chosen yet."
            />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Buying a skill costs {SKILL_COST} Skill Points. Press and hold a skill to read its
              description.
            </Typography>
          </Stack>
        </Paper>

        {TIERS.map((rank) => (
          <Paper key={rank} component="section" variant="outlined" sx={{ p: 2.5 }} aria-labelledby={`${titleId}-${rank}`}>
            <Typography
              id={`${titleId}-${rank}`}
              variant="overline"
              component="h3"
              sx={{ display: 'block', lineHeight: 1.2, fontWeight: 700, mb: 1.5 }}
            >
              {rank} Skills ({formatSigned(SKILL_BONUS_BY_RANK[rank])} Bonus)
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 2, rowGap: 0.5 }}>
              {TIER_SKILLS[rank].map((id) => {
                const ownership = skillOwnership(character, id)
                const locked = ownership === 'class' || ownership === 'granted'
                const blocked = ownership === null && purchaseBlocker(character, id) !== null
                return (
                  <SkillRow
                    key={id}
                    skill={getSkill(id)}
                    checked={ownership !== null}
                    disabled={locked || blocked}
                    onToggle={() => onToggleSkill(id)}
                    onShowDescription={() => setDescribing(id)}
                  />
                )
              })}
            </Box>
          </Paper>
        ))}
      </Stack>

      <SkillDescriptionDialog
        skill={describing ? getSkill(describing) : null}
        onClose={() => setDescribing(null)}
      />
    </Drawer>
  )
}
