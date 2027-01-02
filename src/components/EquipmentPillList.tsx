import { useState } from 'react'
import { type FlavorField, FLAVOR_TABLES } from '../domain/flavorFields'
import type { Character } from '../domain/types'
import { CoinDetails } from './CoinDetails'
import { EquipmentDetailDialog } from './EquipmentDetailDialog'
import { FlavorDetails } from './FlavorDetails'
import { Pill, PillRow } from './Pill'
import { type FlavorEntry, flavorEntries } from './labels'

interface FlavorPillProps extends FlavorEntry {
  onSelect: (index: number) => void
}

const FlavorPill = ({ field, label, value, onSelect }: FlavorPillProps) => {
  const [open, setOpen] = useState(false)
  const [choosing, setChoosing] = useState(false)

  return (
    <>
      <Pill
        label={label}
        onClick={() => {
          // Reset on open, not on close, so the body does not change while the dialog fades out.
          setChoosing(false)
          setOpen(true)
        }}
        opensDialog
      />
      <EquipmentDetailDialog
        title={label}
        // The full list would be far too long as a description.
        describedByContent={!choosing}
        open={open}
        onClose={() => setOpen(false)}
      >
        <FlavorDetails
          label={label}
          value={value}
          options={FLAVOR_TABLES[field]}
          choosing={choosing}
          onChoose={() => setChoosing(true)}
          onSelect={(index) => {
            onSelect(index)
            setChoosing(false)
          }}
        />
      </EquipmentDetailDialog>
    </>
  )
}

interface CoinPillProps {
  coin: number
  onAdjust: (delta: number) => void
}

const CoinPill = ({ coin, onAdjust }: CoinPillProps) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Pill label={`${coin} Coin`} onClick={() => setOpen(true)} opensDialog />
      <EquipmentDetailDialog title="Coin" open={open} onClose={() => setOpen(false)}>
        <CoinDetails coin={coin} onAdjust={onAdjust} />
      </EquipmentDetailDialog>
    </>
  )
}

interface EquipmentPillListProps {
  character: Character
  /** Receives the index of the picked entry in the field's table. */
  onEditFlavor: (field: FlavorField, index: number) => void
  /** Receives the amount to add, negative to subtract. */
  onAdjustCoin: (delta: number) => void
}

/**
 * Wrapping row of a character's coin and flavor equipment, set or not; each opens its
 * details, where it can be changed. Coin is always first and the flavor items always
 * last; pills for any other equipment belong between them.
 */
export const EquipmentPillList = ({ character, onEditFlavor, onAdjustCoin }: EquipmentPillListProps) => (
  <PillRow>
    <li key="coin">
      <CoinPill coin={character.coin} onAdjust={onAdjustCoin} />
    </li>
    {flavorEntries(character).map((entry) => (
      <li key={entry.field}>
        <FlavorPill {...entry} onSelect={(index) => onEditFlavor(entry.field, index)} />
      </li>
    ))}
  </PillRow>
)
