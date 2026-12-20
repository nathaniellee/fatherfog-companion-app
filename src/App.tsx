import { Navigate, Route, Routes } from 'react-router'
import { AppShell } from './components/AppShell'
import { CharacterDetailView } from './components/CharacterDetailView'
import { CharactersView } from './components/CharactersView'
import { CreationWizard } from './components/CreationWizard'
import { DiceRollerView } from './components/DiceRollerView'

/** Route table (docs/SPEC.md §7). The router itself is provided by `main.tsx`. */
export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/characters" element={<CharactersView />} />
        <Route path="/characters/new" element={<CreationWizard />} />
        <Route path="/characters/:id" element={<CharacterDetailView />} />
        <Route path="/dice" element={<DiceRollerView />} />
        <Route path="*" element={<Navigate to="/characters" replace />} />
      </Route>
    </Routes>
  )
}
