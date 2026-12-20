import { type KeyboardEvent, type SyntheticEvent, useId, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import { useNavigate } from 'react-router'
import { getClass } from '../domain/data/classes'
import { type SavedCharacter, sortByLastUpdated } from '../domain/roster'
import { clearDraft, loadCharacters, loadDraft } from '../storage/characterStorage'
import { TRACKER_MAX_WIDTH_PX } from '../theme'

/** Not implemented yet, so always rendered disabled (docs/SPEC.md §7). */
const ROW_ACTIONS = [
  { label: 'Export', Icon: FileDownloadIcon },
  { label: 'Copy', Icon: ContentCopyIcon },
  { label: 'Delete', Icon: DeleteOutlineIcon },
] as const

const stopPropagation = (event: SyntheticEvent) => event.stopPropagation()

function CharacterRow({ saved, onOpen }: { saved: SavedCharacter; onOpen: () => void }) {
  const { name, classId } = saved.character

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault() // Space would scroll the page.
    onOpen()
  }

  return (
    <TableRow
      hover
      tabIndex={0}
      aria-label={`View ${name}`}
      onClick={onOpen}
      onKeyDown={handleKeyDown}
      sx={{
        cursor: 'pointer',
        '&:focus-visible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: -2 },
      }}
    >
      <TableCell sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{name}</TableCell>
      <TableCell>{classId ? getClass(classId).name : '—'}</TableCell>
      <TableCell
        align="right"
        padding="none"
        onClick={stopPropagation}
        onKeyDown={stopPropagation}
        sx={{ cursor: 'default', whiteSpace: 'nowrap' }}
      >
        {ROW_ACTIONS.map(({ label, Icon }) => (
          <IconButton key={label} disabled aria-label={`${label} ${name}`}>
            <Icon />
          </IconButton>
        ))}
      </TableCell>
    </TableRow>
  )
}

/** Landing page: saved characters, and the way into the creation wizard. */
export function CharactersView() {
  const navigate = useNavigate()
  const [characters] = useState(() => sortByLastUpdated(loadCharacters()))
  const [promptOpen, setPromptOpen] = useState(false)
  const promptTitleId = useId()

  const openWizard = () => navigate('/characters/new')

  const startCreating = () => {
    if (loadDraft()) setPromptOpen(true)
    else openWizard()
  }

  const restart = () => {
    clearDraft()
    openWizard()
  }

  return (
    <Stack spacing={3} sx={{ maxWidth: TRACKER_MAX_WIDTH_PX, mx: 'auto' }}>
      <Box
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
      >
        <Typography variant="h5" component="h1">
          Characters
        </Typography>
        <Button variant="contained" size="large" onClick={startCreating}>
          Create Character
        </Button>
      </Box>

      {characters.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography sx={{ fontWeight: 700 }}>No characters yet</Typography>
          <Typography sx={{ color: 'text.secondary' }}>Create your first character to get started.</Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table aria-label="Saved characters">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Class</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {characters.map((saved) => (
                <CharacterRow
                  key={saved.id}
                  saved={saved}
                  onOpen={() => navigate(`/characters/${encodeURIComponent(saved.id)}`)}
                />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={promptOpen} onClose={() => setPromptOpen(false)} aria-labelledby={promptTitleId}>
        <DialogTitle id={promptTitleId}>Continue your character?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You have an unfinished character. Continue where you left off, or restart and discard it.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color="error" onClick={restart}>
            Restart
          </Button>
          <Button variant="contained" onClick={openWizard}>
            Continue
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
