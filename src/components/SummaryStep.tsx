import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { personalDetailsComplete } from '../domain/personalDetails'
import type { Character } from '../domain/types'
import { CharacterSummary } from './CharacterSummary'

interface SummaryStepProps {
  character: Character
  onChangeName: (name: string) => void
  onChangePronouns: (pronouns: string) => void
  onCreate: () => void
  onBack: () => void
}

/** Final wizard step: review the character before creating it. Only name and pronouns are editable. */
export function SummaryStep({
  character,
  onChangeName,
  onChangePronouns,
  onCreate,
  onBack,
}: SummaryStepProps) {
  return (
    <CharacterSummary
      title="Summary & Review"
      character={character}
      identity={
        <>
          <TextField
            label="Name"
            required
            fullWidth
            autoComplete="off"
            value={character.name}
            onChange={(event) => onChangeName(event.target.value)}
          />
          <TextField
            label="Pronouns"
            required
            fullWidth
            autoComplete="off"
            value={character.pronouns}
            onChange={(event) => onChangePronouns(event.target.value)}
          />
        </>
      }
      actions={
        <>
          <Button size="large" onClick={onBack} sx={{ flexShrink: 0 }}>
            Back
          </Button>
          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={!personalDetailsComplete(character)}
            onClick={onCreate}
          >
            Create
          </Button>
        </>
      }
    />
  )
}
