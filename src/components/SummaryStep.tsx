import { type ReactNode, useId } from 'react'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { SAVE_KEYS, STAT_KEYS } from '../domain/creation'
import { getClass } from '../domain/data/classes'
import { getBrooch, getTrinket } from '../domain/data/flavor'
import { inventoryItemLabel } from '../domain/equipment'
import { personalDetailsComplete } from '../domain/personalDetails'
import type { Character } from '../domain/types'
import { AttributeBadge } from './AttributeBadge'
import { ClassTraitList } from './ClassTraitList'
import { SplitPill } from './SplitPill'
import { SAVE_LABELS, STAT_LABELS } from './labels'

interface SummaryStepProps {
  character: Character
  onChangeName: (name: string) => void
  onChangePronouns: (pronouns: string) => void
  onCreate: () => void
  onBack: () => void
}

function SummarySection({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId()
  return (
    <Stack component="section" aria-labelledby={headingId} spacing={1.5}>
      <Typography id={headingId} component="h3" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      {children}
    </Stack>
  )
}

function EquipmentList({ character }: { character: Character }) {
  const { broochIndex, trinketIndex } = character
  const rows = [
    ['Rucksack', character.rucksackId ?? '—'],
    ['Rations', character.rations],
    ['Equipment', character.inventory.map(inventoryItemLabel).join(', ') || 'None'],
    ['Coin', character.coin],
    ['Cloak', character.cloakColor ?? '—'],
    ['Brooch', broochIndex === null ? '—' : getBrooch(broochIndex).title],
    ['Trinket', trinketIndex === null ? '—' : getTrinket(trinketIndex).title],
  ] as const
  return (
    <Stack component="dl" spacing={1} sx={{ m: 0 }}>
      {rows.map(([label, value]) => (
        <Stack key={label} direction="row" sx={{ justifyContent: 'space-between', gap: 2 }}>
          <Typography component="dt" sx={{ color: 'text.secondary', flexShrink: 0 }}>
            {label}
          </Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: 700, textAlign: 'right', overflowWrap: 'anywhere' }}>
            {value}
          </Typography>
        </Stack>
      ))}
    </Stack>
  )
}

/** Final wizard step: review the character before creating it. Only name and pronouns are editable. */
export function SummaryStep({
  character,
  onChangeName,
  onChangePronouns,
  onCreate,
  onBack,
}: SummaryStepProps) {
  const cls = character.classId ? getClass(character.classId) : null

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={4}>
        <Typography variant="h6" component="h2">
          Summary &amp; Review
        </Typography>

        <SummarySection title="Name & Pronouns">
          <TextField
            label="Name"
            required
            fullWidth
            autoComplete="off"
            value={character.name}
            onChange={(event) => onChangeName(event.target.value)}
          />
          <TextField
            label="Pronouns"
            fullWidth
            autoComplete="off"
            value={character.pronouns}
            onChange={(event) => onChangePronouns(event.target.value)}
          />
        </SummarySection>

        <SummarySection title="Stats">
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            {STAT_KEYS.map((key) => (
              <AttributeBadge key={key} label={STAT_LABELS[key]} value={character.stats[key]} />
            ))}
          </Stack>
        </SummarySection>

        <SummarySection title="Saves">
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            {SAVE_KEYS.map((key) => (
              <AttributeBadge key={key} label={SAVE_LABELS[key]} value={character.saves[key]} />
            ))}
          </Stack>
        </SummarySection>

        <SummarySection title="Class">
          <Typography>{cls?.name ?? '—'}</Typography>
          {cls && <ClassTraitList traits={cls.traits} headingComponent="h4" />}
        </SummarySection>

        <SummarySection title="Vitals">
          <SplitPill label="Health" pool={character.health} />
          <SplitPill label="Hope" pool={character.hope} />
        </SummarySection>

        <SummarySection title="Skills">
          <Typography>{character.skills.map((s) => s.skillId).join(', ') || '—'}</Typography>
        </SummarySection>

        <SummarySection title="Equipment">
          <EquipmentList character={character} />
        </SummarySection>

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          <Button size="large" onClick={onBack} sx={{ flexShrink: 0 }}>
            Back
          </Button>
          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={!personalDetailsComplete(character)}
            onClick={onCreate}
          >
            Create
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
