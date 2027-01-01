import { Pill, type PillProps } from './Pill'
import { formatSigned } from './labels'

interface SkillPillProps extends PillProps {
  bonus: number
}

/** Pill showing a skill's name and target modifier, e.g. `Athletics +10`. */
export const SkillPill = ({ label, bonus, ...pillProps }: SkillPillProps) => (
  <Pill label={`${label} ${formatSigned(bonus)}`} {...pillProps} />
)
