import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { getBrooch, getTrinket } from '../domain/data/flavor'
import { inventoryItemLabel } from '../domain/equipment'
import type { Character } from '../domain/types'

type DetailRow = readonly [label: string, value: string | number]

function equipmentRows(character: Character): DetailRow[] {
  const { broochIndex, trinketIndex } = character
  return [
    ['Rations', character.rations],
    ['Equipment', character.inventory.map(inventoryItemLabel).join(', ') || 'None'],
    ['Coin', character.coin],
    ['Cloak', character.cloakColor ?? '—'],
    ['Brooch', broochIndex === null ? '—' : getBrooch(broochIndex).title],
    ['Trinket', trinketIndex === null ? '—' : getTrinket(trinketIndex).title],
  ]
}

interface EquipmentDetailsProps {
  character: Character
  /** Adds the chosen rucksack, which only matters while creating a character. */
  showRucksack?: boolean
}

/** Read-only label/value rows for a character's gear, coin and flavor items. */
export function EquipmentDetails({ character, showRucksack = false }: EquipmentDetailsProps) {
  const rows = equipmentRows(character)
  if (showRucksack) rows.unshift(['Rucksack', character.rucksackId ?? '—'])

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
