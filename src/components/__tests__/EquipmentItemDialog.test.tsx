// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { EquipmentItemDialog } from '../EquipmentItemDialog'

afterEach(cleanup)

it('shows any item, with a quantity of 1 unless given', () => {
  render(
    <EquipmentItemDialog name="Hammer" description="Blunt." onEditQuantity={() => {}} open onClose={() => {}} />,
  )
  expect(screen.getByRole('dialog', { name: 'Equipment Details' })).toBeTruthy()
  expect(screen.getAllByRole('definition').map((value) => value.textContent)).toEqual(['Hammer', 'Blunt.'])
  expect((screen.getByRole('textbox', { name: 'Quantity' }) as HTMLInputElement).value).toBe('1')
})
