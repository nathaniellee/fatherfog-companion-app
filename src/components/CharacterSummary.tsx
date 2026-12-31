import { type ReactNode, useId } from 'react'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { SAVE_KEYS, STAT_KEYS } from '../domain/creation'
import { getClass } from '../domain/data/classes'
import type { Character } from '../domain/types'
import { AttributeBadge } from './AttributeBadge'
import { ClassTraitList } from './ClassTraitList'
import { EquipmentDetails } from './EquipmentDetails'
import { SplitPill } from './SplitPill'
import { TextEntry } from './TextEntry'
import { SAVE_LABELS, STAT_LABELS } from './labels'

/** A titled section of the summary. */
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

interface CharacterSummaryProps {
  title: string
  character: Character
  /** Called with the raw, possibly blank text on every change, then the trimmed text once editing ends. */
  onEditName: (name: string) => void
  /** Called at the same times as `onEditName`. */
  onEditPronouns: (pronouns: string) => void
  /** Footer controls. */
  actions: ReactNode
}

/** Review of a drafted character before it is created. Only name and pronouns are editable. */
export function CharacterSummary({ title, character, onEditName, onEditPronouns, actions }: CharacterSummaryProps) {
  const cls = character.classId ? getClass(character.classId) : null

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={4}>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>

        <SummarySection title="Character Name">
          <TextEntry label="Character Name" value={character.name} onCommit={onEditName} onType={onEditName} />
        </SummarySection>

        <SummarySection title="Pronouns">
          <TextEntry
            label="Pronouns"
            value={character.pronouns}
            onCommit={onEditPronouns}
            onType={onEditPronouns}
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
          <Stack direction="row" spacing={1.5}>
            <SplitPill label="Health" pool={character.health} />
            <SplitPill label="Hope" pool={character.hope} />
          </Stack>
        </SummarySection>

        <SummarySection title="Skills">
          <Typography>{character.skills.map((s) => s.skillId).join(', ') || '—'}</Typography>
        </SummarySection>

        <SummarySection title="Equipment">
          <EquipmentDetails character={character} showRucksack />
        </SummarySection>

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          {actions}
        </Stack>
      </Stack>
    </Paper>
  )
}
