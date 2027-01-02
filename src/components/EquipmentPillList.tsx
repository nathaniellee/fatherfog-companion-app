import { useState } from 'react'
import { getEquipment } from '../domain/data/equipment'
import { type FlavorField, FLAVOR_TABLES } from '../domain/flavorFields'
import type { Character } from '../domain/types'
import { CoinDetails } from './CoinDetails'
import { EquipmentDetailDialog } from './EquipmentDetailDialog'
import { EquipmentItemDialog } from './EquipmentItemDialog'
import { FlavorDetails } from './FlavorDetails'
import { Pill, PillRow } from './Pill'
import { type FlavorEntry, flavorEntries, quantityLabel } from './labels'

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
      <Pill label={quantityLabel(coin, 'Coin', 'Coins')} onClick={() => setOpen(true)} opensDialog />
      <EquipmentDetailDialog title="Coin" open={open} onClose={() => setOpen(false)}>
        <CoinDetails coin={coin} onAdjust={onAdjust} />
      </EquipmentDetailDialog>
    </>
  )
}

interface RationsPillProps {
  rations: number
  onEdit: (rations: number) => void
}

const RationsPill = ({ rations, onEdit }: RationsPillProps) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Pill label={quantityLabel(rations, 'Ration', 'Rations')} onClick={() => setOpen(true)} opensDialog />
      <EquipmentItemDialog
        name="Rations"
        // Temporary: borrows Dried Meal's description until equipment name/description mappings are formalized.
        description={getEquipment('dried-meal').description ?? '—'}
        quantity={rations}
        onEditQuantity={onEdit}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  )
}

interface EquipmentPillListProps {
  character: Character
  /** Receives the index of the picked entry in the field's table. */
  onEditFlavor: (field: FlavorField, index: number) => void
  /** Receives the amount to add, negative to subtract. */
  onAdjustCoin: (delta: number) => void
  onEditRations: (rations: number) => void
}

/**
 * Wrapping row of a character's coin, rations and flavor equipment, set or not; each opens
 * its details, where it can be changed. Coin is always first, then rations, and the flavor
 * items are always last; pills for any other equipment belong before those.
 */
export const EquipmentPillList = ({
  character,
  onEditFlavor,
  onAdjustCoin,
  onEditRations,
}: EquipmentPillListProps) => (
  <PillRow>
    <li key="coin">
      <CoinPill coin={character.coin} onAdjust={onAdjustCoin} />
    </li>
    <li key="rations">
      <RationsPill rations={character.rations} onEdit={onEditRations} />
    </li>
    {flavorEntries(character).map((entry) => (
      <li key={entry.field}>
        <FlavorPill {...entry} onSelect={(index) => onEditFlavor(entry.field, index)} />
      </li>
    ))}
  </PillRow>
)
