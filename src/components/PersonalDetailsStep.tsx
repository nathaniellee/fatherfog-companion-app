import { type ReactNode, useId } from 'react'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { personalDetailsComplete } from '../domain/personalDetails'
import type { Character } from '../domain/types'

interface PersonalDetailsStepProps {
  character: Character
  onChangeName: (name: string) => void
  onChangePronouns: (pronouns: string) => void
  onRandomizePronouns: () => void
  onConfirm: () => void
  onBack: () => void
}

interface DetailsSectionProps {
  title: string
  /** Id of the field the heading labels. */
  inputId: string
  children: ReactNode
}

/** A section whose overline heading doubles as its field's label. */
function DetailsSection({ title, inputId, children }: DetailsSectionProps) {
  const headingId = useId()
  return (
    <Stack component="section" aria-labelledby={headingId} spacing={1.25}>
      <Typography
        id={headingId}
        variant="overline"
        component="label"
        htmlFor={inputId}
        sx={{ lineHeight: 1.2, fontWeight: 700, color: 'text.secondary' }}
      >
        {title}
      </Typography>
      {children}
    </Stack>
  )
}

/** Final creation step: a required character name and required free-text pronouns. */
export function PersonalDetailsStep({
  character,
  onChangeName,
  onChangePronouns,
  onRandomizePronouns,
  onConfirm,
  onBack,
}: PersonalDetailsStepProps) {
  const nameId = useId()
  const pronounsId = useId()
  const complete = personalDetailsComplete(character)

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack
        component="form"
        noValidate
        spacing={3}
        onSubmit={(event) => {
          event.preventDefault()
          if (complete) onConfirm()
        }}
      >
        <Typography variant="h6" component="h2">
          Personal Details
        </Typography>

        <DetailsSection title="Character Name" inputId={nameId}>
          <TextField
            id={nameId}
            required
            fullWidth
            autoComplete="off"
            value={character.name}
            onChange={(event) => onChangeName(event.target.value)}
          />
        </DetailsSection>

        <DetailsSection title="Pronouns" inputId={pronounsId}>
          <TextField
            id={pronounsId}
            required
            fullWidth
            autoComplete="off"
            value={character.pronouns}
            onChange={(event) => onChangePronouns(event.target.value)}
          />
          <Button variant="outlined" size="large" onClick={onRandomizePronouns} sx={{ alignSelf: 'center' }}>
            Randomize
          </Button>
        </DetailsSection>

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
          <Button size="large" onClick={onBack} sx={{ flexShrink: 0 }}>
            Back
          </Button>
          <Button type="submit" variant="contained" size="large" fullWidth disabled={!complete}>
            Confirm
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
