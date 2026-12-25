import { type ReactNode, useId } from 'react'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { SAVE_KEYS, STAT_KEYS } from '../domain/creation'
import { getClass } from '../domain/data/classes'
import { getBrooch, getTrinket } from '../domain/data/flavor'
import { inventoryItemLabel } from '../domain/equipment'
import type { NumericField } from '../domain/numericFields'
import type { Character } from '../domain/types'
import { AttributeBadge } from './AttributeBadge'
import { ClassTraitList } from './ClassTraitList'
import { SkillPillList } from './SkillPillList'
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

type DetailRow = readonly [label: string, value: string | number]

/** Read-only label/value rows. */
function DetailList({ rows }: { rows: readonly DetailRow[] }) {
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

function equipmentRows(character: Character): DetailRow[] {
  const { broochIndex, trinketIndex } = character
  return [
    ['Rucksack', character.rucksackId ?? '—'],
    ['Rations', character.rations],
    ['Equipment', character.inventory.map(inventoryItemLabel).join(', ') || 'None'],
    ['Coin', character.coin],
    ['Cloak', character.cloakColor ?? '—'],
    ['Brooch', broochIndex === null ? '—' : getBrooch(broochIndex).title],
    ['Trinket', trinketIndex === null ? '—' : getTrinket(trinketIndex).title],
  ]
}

interface CharacterSummaryProps {
  /** Heading above the sheet. Omit to start with the name. */
  title?: string
  character: Character
  onEditName: (name: string) => void
  onEditPronouns: (pronouns: string) => void
  /**
   * Calls `onEditName` and `onEditPronouns` with the raw, possibly blank text on every
   * change too, not only with the trimmed text once editing ends.
   */
  editIdentityLive?: boolean
  /** Footer controls. */
  actions: ReactNode
  /** Makes the Stats, Saves and Vitals editable in place. Omit for a read-only sheet. */
  onEditNumber?: (field: NumericField, value: number) => void
  /** Shows skills as pills with modifiers that open their details. Omit for plain, comma-separated names. */
  interactiveSkills?: boolean
}

/** Character sheet shared by the wizard's Summary step and the detail view. */
export function CharacterSummary({
  title,
  character,
  onEditName,
  onEditPronouns,
  editIdentityLive = false,
  actions,
  onEditNumber,
  interactiveSkills = false,
}: CharacterSummaryProps) {
  const cls = character.classId ? getClass(character.classId) : null
  const commit = (field: NumericField) => onEditNumber && ((value: number) => onEditNumber(field, value))

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={4}>
        {title && (
          <Typography variant="h6" component="h2">
            {title}
          </Typography>
        )}

        <SummarySection title="Character Name">
          <TextEntry
            label="Character Name"
            value={character.name}
            onCommit={onEditName}
            onType={editIdentityLive ? onEditName : undefined}
          />
        </SummarySection>

        <SummarySection title="Pronouns">
          <TextEntry
            label="Pronouns"
            value={character.pronouns}
            onCommit={onEditPronouns}
            onType={editIdentityLive ? onEditPronouns : undefined}
          />
        </SummarySection>

        <SummarySection title="Stats">
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            {STAT_KEYS.map((key) => (
              <AttributeBadge key={key} label={STAT_LABELS[key]} value={character.stats[key]} onCommit={commit(key)} />
            ))}
          </Stack>
        </SummarySection>

        <SummarySection title="Saves">
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            {SAVE_KEYS.map((key) => (
              <AttributeBadge key={key} label={SAVE_LABELS[key]} value={character.saves[key]} onCommit={commit(key)} />
            ))}
          </Stack>
        </SummarySection>

        <SummarySection title="Class">
          <Typography>{cls?.name ?? '—'}</Typography>
          {cls && <ClassTraitList traits={cls.traits} headingComponent="h4" />}
        </SummarySection>

        <SummarySection title="Vitals">
          <SplitPill
            label="Health"
            pool={character.health}
            onCommit={
              onEditNumber &&
              ((part, value) => onEditNumber(part === 'max' ? 'maxHealth' : 'currentHealth', value))
            }
          />
          <SplitPill
            label="Hope"
            pool={character.hope}
            onCommit={
              onEditNumber && ((part, value) => onEditNumber(part === 'max' ? 'maxHope' : 'currentHope', value))
            }
          />
        </SummarySection>

        <SummarySection title="Skills">
          {interactiveSkills && character.skills.length > 0 ? (
            <SkillPillList skills={character.skills} />
          ) : (
            <Typography>{character.skills.map((s) => s.skillId).join(', ') || '—'}</Typography>
          )}
        </SummarySection>

        <SummarySection title="Equipment">
          <DetailList rows={equipmentRows(character)} />
        </SummarySection>

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          {actions}
        </Stack>
      </Stack>
    </Paper>
  )
}
