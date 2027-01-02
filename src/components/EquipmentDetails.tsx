import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { inventoryItemLabel } from '../domain/equipment'
import type { Character } from '../domain/types'
import { flavorEntries } from './labels'

type DetailRow = readonly [label: string, value: string | number]

function equipmentRows(character: Character): DetailRow[] {
  return [
    ['Rations', character.rations],
    ['Equipment', character.inventory.map(inventoryItemLabel).join(', ') || 'None'],
  ]
}

interface EquipmentDetailsProps {
  character: Character
  /** Adds the chosen rucksack, which only matters while creating a character. */
  showRucksack?: boolean
  /** Adds coin and the flavor items as rows. Turn off where `EquipmentPillList` shows them instead. */
  showCoinAndFlavor?: boolean
}

/** Read-only label/value rows for a character's gear, coin and flavor items. */
export function EquipmentDetails({ character, showRucksack = false, showCoinAndFlavor = true }: EquipmentDetailsProps) {
  const rows = equipmentRows(character)
  if (showRucksack) rows.unshift(['Rucksack', character.rucksackId ?? '—'])
  if (showCoinAndFlavor) {
    rows.push(
      ['Coin', character.coin],
      ...flavorEntries(character).map(({ label, value }): DetailRow => [label, value ?? '—']),
    )
  }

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
