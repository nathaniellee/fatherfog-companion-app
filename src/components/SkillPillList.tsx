import { useState } from 'react'
import { getSkill } from '../domain/data/skills'
import type { OwnedSkill } from '../domain/types'
import { SkillDetailDialog } from './SkillDetailDialog'
import { SkillPill, SkillPillRow } from './SkillPill'
import { ownedSkillLabel } from './labels'

const SkillDetailPill = ({ skill }: { skill: OwnedSkill }) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <SkillPill
        label={ownedSkillLabel(skill)}
        bonus={getSkill(skill.skillId).bonus}
        onClick={() => setOpen(true)}
        opensDialog
      />
      <SkillDetailDialog skill={skill} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

/** Wrapping row of owned skills with their target modifiers; each opens its details. */
export const SkillPillList = ({ skills }: { skills: readonly OwnedSkill[] }) => (
  <SkillPillRow>
    {skills.map((skill, index) => (
      // The same skill can be owned twice, so the ID alone is not unique.
      <li key={`${skill.skillId}-${index}`}>
        <SkillDetailPill skill={skill} />
      </li>
    ))}
  </SkillPillRow>
)
