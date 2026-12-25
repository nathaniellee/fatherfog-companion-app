import { useState } from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import { getSkill } from '../domain/data/skills'
import type { OwnedSkill } from '../domain/types'
import { SkillDetailDialog } from './SkillDetailDialog'
import { formatSigned, ownedSkillLabel } from './labels'

const SkillPill = ({ skill }: { skill: OwnedSkill }) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Chip
        label={`${ownedSkillLabel(skill)} ${formatSigned(getSkill(skill.skillId).bonus)}`}
        variant="outlined"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        sx={{ maxWidth: '100%', borderRadius: 999, fontWeight: 600, borderColor: 'primary.main' }}
      />
      <SkillDetailDialog skill={skill} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

/** Wrapping row of owned skills with their target modifiers; each opens its details. */
export const SkillPillList = ({ skills }: { skills: readonly OwnedSkill[] }) => (
  <Box component="ul" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, listStyle: 'none', m: 0, p: 0 }}>
    {skills.map((skill, index) => (
      // The same skill can be owned twice, so the ID alone is not unique.
      <Box component="li" key={`${skill.skillId}-${index}`} sx={{ maxWidth: '100%' }}>
        <SkillPill skill={skill} />
      </Box>
    ))}
  </Box>
)
