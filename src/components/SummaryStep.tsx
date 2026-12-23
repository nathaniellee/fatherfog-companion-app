import Button from '@mui/material/Button'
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
      onEditName={onChangeName}
      onEditPronouns={onChangePronouns}
      // Live, so the draft is never behind what is on screen and Create reacts to a blank field.
      editIdentityLive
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
