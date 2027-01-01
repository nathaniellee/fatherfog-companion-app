import { useState } from 'react'
import { type FlavorField, FLAVOR_TABLES } from '../domain/flavorFields'
import type { Character } from '../domain/types'
import { EquipmentDetailDialog } from './EquipmentDetailDialog'
import { Pill, PillRow } from './Pill'
import { type FlavorEntry, flavorEntries } from './labels'

interface EquipmentDetailPillProps extends FlavorEntry {
  onSelect: (index: number) => void
}

const EquipmentDetailPill = ({ field, label, value, onSelect }: EquipmentDetailPillProps) => {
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
        value={value}
        options={FLAVOR_TABLES[field]}
        choosing={choosing}
        onChoose={() => setChoosing(true)}
        onSelect={(index) => {
          onSelect(index)
          setChoosing(false)
        }}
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
}

/** Wrapping row of a character's flavor equipment, set or not; each opens its details, where it can be changed. */
export const EquipmentPillList = ({ character, onEditFlavor }: EquipmentPillListProps) => (
  <PillRow>
    {flavorEntries(character).map((entry) => (
      <li key={entry.field}>
        <EquipmentDetailPill {...entry} onSelect={(index) => onEditFlavor(entry.field, index)} />
      </li>
    ))}
  </PillRow>
)
