import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link, useParams } from 'react-router'
import { type NumericField, setNumericField } from '../domain/numericFields'
import { findCharacter, updateCharacter } from '../storage/characterStorage'
import { APP_MAX_WIDTH_PX } from '../theme'
import { CharacterSummary, DetailList } from './CharacterSummary'

const BackToCharactersControl = () => (
  <Button component={Link} to="/characters" variant="outlined" size="large" fullWidth>
    Back to Characters
  </Button>
)

/** One saved character, with its numeric fields editable in place. */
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

  const editNumber = (field: NumericField, value: number) => {
    // An edit that changes nothing must not move the character up the list.
    if (setNumericField(character, field, value) === character) return
    const updated = updateCharacter(id, (stored) => setNumericField(stored, field, value))
    if (updated) setSaved(updated)
    setSaveFailed(!updated)
  }

  return (
    <Box sx={{ maxWidth: APP_MAX_WIDTH_PX, mx: 'auto' }}>
      <CharacterSummary
        title="Character Details"
        character={character}
        onEditNumber={editNumber}
        identity={
          <DetailList
            rows={[
              ['Name', character.name],
              ['Pronouns', character.pronouns],
            ]}
          />
        }
        actions={<BackToCharactersControl />}
      />
      <Snackbar open={saveFailed} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="error" variant="filled" onClose={() => setSaveFailed(false)}>
          Your change could not be saved. Browser storage may be full or blocked.
        </Alert>
      </Snackbar>
    </Box>
  )
}
