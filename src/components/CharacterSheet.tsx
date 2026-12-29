import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { SAVE_KEYS, STAT_KEYS } from '../domain/creation'
import { getClass } from '../domain/data/classes'
import type { NumericField } from '../domain/numericFields'
import type { Character } from '../domain/types'
import { AttributeBadge } from './AttributeBadge'
import { ClassTraitList } from './ClassTraitList'
import { EquipmentDetails } from './EquipmentDetails'
import { SectionCard } from './SectionCard'
import { SkillPillList } from './SkillPillList'
import { SplitPill } from './SplitPill'
import { TextEntry } from './TextEntry'
import { SAVE_LABELS, STAT_LABELS } from './labels'

interface IdentityFieldProps {
  label: string
  value: string
  onCommit: (value: string) => void
}

/** Editable text beneath its visible label. */
function IdentityField({ label, value, onCommit }: IdentityFieldProps) {
  return (
    <Stack spacing={1.5}>
      {/* Hidden from assistive tech because the input already carries the same name. */}
      <Typography aria-hidden sx={{ fontWeight: 'fontWeightBold' }}>
        {label}
      </Typography>
      <TextEntry label={label} value={value} onCommit={onCommit} />
    </Stack>
  )
}

interface CharacterSheetProps {
  character: Character
  onEditName: (name: string) => void
  onEditPronouns: (pronouns: string) => void
  onEditNumber: (field: NumericField, value: number) => void
}

/** The sheet a player uses at the table: one card per section, editable in place. */
export function CharacterSheet({ character, onEditName, onEditPronouns, onEditNumber }: CharacterSheetProps) {
  const cls = character.classId ? getClass(character.classId) : null

  return (
    <Stack spacing={2}>
      <SectionCard>
        <IdentityField label="Character Name" value={character.name} onCommit={onEditName} />
        {/* Sets the two fields further apart than a label is from its value. */}
        <Box sx={{ pt: 1.5 }}>
          <IdentityField label="Pronouns" value={character.pronouns} onCommit={onEditPronouns} />
        </Box>
      </SectionCard>

      <SectionCard title="Vitals">
        <SplitPill
          label="Health"
          pool={character.health}
          onCommit={(part, value) => onEditNumber(part === 'max' ? 'maxHealth' : 'currentHealth', value)}
        />
        <SplitPill
          label="Hope"
          pool={character.hope}
          onCommit={(part, value) => onEditNumber(part === 'max' ? 'maxHope' : 'currentHope', value)}
        />
      </SectionCard>

      <SectionCard title="Stats">
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
          {STAT_KEYS.map((key) => (
            <AttributeBadge
              key={key}
              label={STAT_LABELS[key]}
              value={character.stats[key]}
              onCommit={(value) => onEditNumber(key, value)}
            />
          ))}
        </Stack>
      </SectionCard>

      <SectionCard title="Saves">
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
          {SAVE_KEYS.map((key) => (
            <AttributeBadge
              key={key}
              label={SAVE_LABELS[key]}
              value={character.saves[key]}
              onCommit={(value) => onEditNumber(key, value)}
            />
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
