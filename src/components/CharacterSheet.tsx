import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { SAVE_KEYS, STAT_KEYS } from '../domain/creation'
import { getClass } from '../domain/data/classes'
import type { VitalField } from '../domain/numericFields'
import type { Character } from '../domain/types'
import { AttributeBadge } from './AttributeBadge'
import { ClassTraitList } from './ClassTraitList'
import { EquipmentDetails } from './EquipmentDetails'
import { SectionCard } from './SectionCard'
import { SkillPillList } from './SkillPillList'
import { SplitPill } from './SplitPill'
import { SAVE_LABELS, STAT_LABELS } from './labels'

/** Large read-only text beneath its label. */
function IdentityField({ label, value }: { label: string; value: string }) {
  return (
    <Stack component="dl" spacing={1.5} sx={{ m: 0 }}>
      <Typography component="dt" sx={{ fontWeight: 'fontWeightBold' }}>
        {label}
      </Typography>
      <Typography
        component="dd"
        sx={{ m: 0, fontSize: 24, fontWeight: 'fontWeightBold', lineHeight: '32px', overflowWrap: 'anywhere' }}
      >
        {value}
      </Typography>
    </Stack>
  )
}

interface CharacterSheetProps {
  character: Character
  onEditVital: (field: VitalField, value: number) => void
}

/** The sheet a player uses at the table: one card per section. Only Vitals are editable in place. */
export function CharacterSheet({ character, onEditVital }: CharacterSheetProps) {
  const cls = character.classId ? getClass(character.classId) : null

  return (
    <Stack spacing={2}>
      <SectionCard>
        <IdentityField label="Character Name" value={character.name} />
        {/* Sets the two fields further apart than a label is from its value. */}
        <Box sx={{ pt: 1.5 }}>
          <IdentityField label="Pronouns" value={character.pronouns} />
        </Box>
      </SectionCard>

      <SectionCard title="Vitals">
        <SplitPill
          label="Health"
          pool={character.health}
          onCommit={(part, value) => onEditVital(part === 'max' ? 'maxHealth' : 'currentHealth', value)}
        />
        <SplitPill
          label="Hope"
          pool={character.hope}
          onCommit={(part, value) => onEditVital(part === 'max' ? 'maxHope' : 'currentHope', value)}
        />
      </SectionCard>

      <SectionCard title="Stats">
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
          {STAT_KEYS.map((key) => (
            <AttributeBadge key={key} label={STAT_LABELS[key]} value={character.stats[key]} />
          ))}
        </Stack>
      </SectionCard>

      <SectionCard title="Saves">
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
          {SAVE_KEYS.map((key) => (
            <AttributeBadge key={key} label={SAVE_LABELS[key]} value={character.saves[key]} />
          ))}
        </Stack>
      </SectionCard>

      <SectionCard title="Class">
        <Typography>{cls?.name ?? '—'}</Typography>
        {cls && <ClassTraitList traits={cls.traits} headingComponent="h4" />}
      </SectionCard>

      <SectionCard title="Skills">
        {character.skills.length > 0 ? <SkillPillList skills={character.skills} /> : <Typography>—</Typography>}
      </SectionCard>

      <SectionCard title="Equipment">
        <EquipmentDetails character={character} />
      </SectionCard>
    </Stack>
  )
}
