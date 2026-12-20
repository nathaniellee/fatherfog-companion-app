import { useMemo } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link, useParams } from 'react-router'
import { findCharacter } from '../storage/characterStorage'
import { APP_MAX_WIDTH_PX } from '../theme'
import { CharacterSummary, DetailList } from './CharacterSummary'

const BackToCharactersControl = () => (
  <Button component={Link} to="/characters" variant="outlined" size="large" fullWidth>
    Back to Characters
  </Button>
)

/** Read-only view of one saved character. */
export function CharacterDetailView() {
  const { id = '' } = useParams()
  const saved = useMemo(() => findCharacter(id), [id])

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
  return (
    <Box sx={{ maxWidth: APP_MAX_WIDTH_PX, mx: 'auto' }}>
      <CharacterSummary
        title="Character Details"
        character={character}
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
    </Box>
  )
}
