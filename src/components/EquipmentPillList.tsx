import { useState } from 'react'
import type { Character } from '../domain/types'
import { EquipmentDetailDialog } from './EquipmentDetailDialog'
import { Pill, PillRow } from './Pill'
import { type FlavorEntry, flavorEntries } from './labels'

const EquipmentDetailPill = ({ label, value }: FlavorEntry) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Pill label={label} onClick={() => setOpen(true)} opensDialog />
      <EquipmentDetailDialog title={label} value={value} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

/** Wrapping row of a character's flavor equipment, set or not; each opens its details. */
export const EquipmentPillList = ({ character }: { character: Character }) => (
  <PillRow>
    {flavorEntries(character).map((entry) => (
      <li key={entry.label}>
        <EquipmentDetailPill {...entry} />
      </li>
    ))}
  </PillRow>
)
