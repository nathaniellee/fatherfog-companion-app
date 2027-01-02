import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link, useParams } from 'react-router'
import { adjustCoin } from '../domain/coin'
import { setFlavorField } from '../domain/flavorFields'
import { setInventoryQuantity } from '../domain/inventory'
import { setNumericField } from '../domain/numericFields'
import { setRations } from '../domain/rations'
import type { Character } from '../domain/types'
import { findCharacter, updateCharacter } from '../storage/characterStorage'
import { APP_MAX_WIDTH_PX } from '../theme'
import { CharacterSheet } from './CharacterSheet'

const BackToCharactersControl = () => (
  <Button component={Link} to="/characters" variant="outlined" size="large" fullWidth>
    Select Character
  </Button>
)

/** One saved character, with its Vitals and equipment editable. */
export function CharacterDetailView() {
  const { id = '' } = useParams()
  return <CharacterDetail key={id} id={id} />
}

function CharacterDetail({ id }: { id: string }) {
  const [saved, setSaved] = useState(() => findCharacter(id))
  const [saveFailed, setSaveFailed] = useState(false)

  if (!saved) {
    return (
      <Stack spacing={3} sx={{ maxWidth: APP_MAX_WIDTH_PX, mx: 'auto', py: 6, textAlign: 'center' }}>
        <Typography variant="h5" component="h1">
          Character not found
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          This character is not saved on this device.
        </Typography>
        <BackToCharactersControl />
      </Stack>
    )
  }

  const { character } = saved

  const edit = (change: (character: Character) => Character) => {
    // An edit that changes nothing must not move the character up the list.
    if (change(character) === character) return
    const updated = updateCharacter(id, change)
    if (updated) setSaved(updated)
    setSaveFailed(!updated)
  }

  return (
    <Box sx={{ maxWidth: APP_MAX_WIDTH_PX, mx: 'auto' }}>
      <Stack spacing={3}>
        <CharacterSheet
          character={character}
          onEditVital={(field, value) => edit((stored) => setNumericField(stored, field, value))}
          onEditFlavor={(field, index) => edit((stored) => setFlavorField(stored, field, index))}
          onAdjustCoin={(delta) => edit((stored) => adjustCoin(stored, delta))}
          onEditRations={(rations) => edit((stored) => setRations(stored, rations))}
          onEditInventory={(instanceId, quantity) =>
            edit((stored) => setInventoryQuantity(stored, instanceId, quantity))
          }
        />
        <BackToCharactersControl />
      </Stack>
      <Snackbar open={saveFailed} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="error" variant="filled" onClose={() => setSaveFailed(false)}>
          Your change could not be saved. Browser storage may be full or blocked.
        </Alert>
      </Snackbar>
    </Box>
  )
}
