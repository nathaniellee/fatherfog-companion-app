import { useState } from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import { getSkill } from '../domain/data/skills'
import type { OwnedSkill } from '../domain/types'
import { MIN_TOUCH_TARGET_PX } from '../theme'
import { SkillDetailDialog } from './SkillDetailDialog'
import { formatSigned, ownedSkillLabel } from './labels'

const PILL_HEIGHT_PX = 36
/** Space between rows, filled by the pills' tap areas so each is still full height. */
const ROW_GAP_PX = MIN_TOUCH_TARGET_PX - PILL_HEIGHT_PX

const SkillPill = ({ skill }: { skill: OwnedSkill }) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Chip
        label={`${ownedSkillLabel(skill)} ${formatSigned(getSkill(skill.skillId).bonus)}`}
        variant="outlined"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        sx={{
          maxWidth: '100%',
          height: PILL_HEIGHT_PX,
          minHeight: PILL_HEIGHT_PX,
          borderRadius: 999,
          fontWeight: 600,
          borderColor: 'primary.main',
          '& .MuiChip-label': { px: 1.25 },
          // Extends the tap area above and below the pill (the extra 1px covers its border).
          '&::after': { content: '""', position: 'absolute', insetInline: 0, insetBlock: `${-ROW_GAP_PX / 2 - 1}px` },
        }}
      />
      <SkillDetailDialog skill={skill} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

/** Wrapping row of owned skills with their target modifiers; each opens its details. */
export const SkillPillList = ({ skills }: { skills: readonly OwnedSkill[] }) => (
  <Box
    component="ul"
    sx={{
      display: 'flex',
      flexWrap: 'wrap',
      columnGap: 0.75,
      rowGap: `${ROW_GAP_PX}px`,
      listStyle: 'none',
      m: 0,
      p: 0,
    }}
  >
    {skills.map((skill, index) => (
      // The same skill can be owned twice, so the ID alone is not unique.
      <Box component="li" key={`${skill.skillId}-${index}`} sx={{ maxWidth: '100%' }}>
        <SkillPill skill={skill} />
      </Box>
    ))}
  </Box>
)
