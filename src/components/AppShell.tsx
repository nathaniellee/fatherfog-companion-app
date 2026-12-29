import { useLayoutEffect } from 'react'
import AppBar from '@mui/material/AppBar'
import BottomNavigation from '@mui/material/BottomNavigation'
import BottomNavigationAction from '@mui/material/BottomNavigationAction'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import CasinoIcon from '@mui/icons-material/Casino'
import GroupsIcon from '@mui/icons-material/Groups'
import { Link, Outlet, useLocation, useNavigationType } from 'react-router'
import { loadActiveCharacter } from '../storage/characterStorage'

const DESTINATIONS = [
  { to: '/characters', label: 'Character', Icon: GroupsIcon },
  { to: '/dice', label: 'Roll', Icon: CasinoIcon },
] as const

type Destination = (typeof DESTINATIONS)[number]

interface NavigationProps {
  /** `null` when no characters are saved. */
  activeCharacterId: string | null
}

const isCurrent = ({ to }: Destination, pathname: string) => pathname === to || pathname.startsWith(`${to}/`)

/**
 * Character opens the active character, or the listing when there is none. Roll
 * needs a character; without one it renders as a native disabled button, since
 * a link cannot be disabled. The current destination is set by section rather
 * than by `NavLink`, whose exact target would not match the listing or wizard.
 */
const linkProps = (destination: Destination, activeCharacterId: string | null, pathname: string) => {
  const { to } = destination
  if (to === '/dice' && activeCharacterId === null) return { disabled: true }
  return {
    component: Link,
    to:
      to === '/characters' && activeCharacterId !== null
        ? `/characters/${encodeURIComponent(activeCharacterId)}`
        : to,
    'aria-current': isCurrent(destination, pathname) ? ('page' as const) : undefined,
  }
}

/** Top app bar for `sm+`. */
function TopNavigation({ activeCharacterId }: NavigationProps) {
  const { pathname } = useLocation()
  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={0}
      sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}
    >
      <Toolbar sx={{ gap: 1 }}>
        <Typography sx={{ flexGrow: 1, fontWeight: 700 }}>Fatherfog 0e</Typography>
        <Box component="nav" aria-label="Main" sx={{ display: 'flex', gap: 1 }}>
          {DESTINATIONS.map((destination) => (
            <Button
              key={destination.to}
              {...linkProps(destination, activeCharacterId, pathname)}
              color="inherit"
              startIcon={<destination.Icon />}
              sx={{
                color: 'text.secondary',
                '&[aria-current="page"]': { color: 'primary.main', bgcolor: 'action.selected' },
              }}
            >
              {destination.label}
            </Button>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  )
}

/** Thumb-reachable bottom bar for phones. */
function BottomNavigationBar({ activeCharacterId }: NavigationProps) {
  const { pathname } = useLocation()
  const active = DESTINATIONS.find((destination) => isCurrent(destination, pathname))
  return (
    <Paper
      component="nav"
      aria-label="Main"
      square
      elevation={3}
      sx={{ position: 'sticky', bottom: 0, zIndex: 'appBar', pb: 'env(safe-area-inset-bottom)' }}
    >
      <BottomNavigation showLabels value={active?.to ?? null}>
        {DESTINATIONS.map((destination) => (
          <BottomNavigationAction
            key={destination.to}
            {...linkProps(destination, activeCharacterId, pathname)}
            value={destination.to}
            label={destination.label}
            icon={<destination.Icon />}
            sx={{ '&.Mui-disabled': { color: 'action.disabled' } }}
          />
        ))}
      </BottomNavigation>
    </Paper>
  )
}

/** New pages open at the top; browser Back/Forward keeps the browser's own restoration. */
function useScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  useLayoutEffect(() => {
    if (navigationType !== 'POP') document.documentElement.scrollTop = 0
  }, [pathname, navigationType])
}

/** Persistent navigation around the routed view. */
export function AppShell() {
  useScrollToTop()
  const theme = useTheme()
  const wide = useMediaQuery(theme.breakpoints.up('sm'), { noSsr: true })
  // Re-read on every navigation (`useScrollToTop` subscribes to the location), so opening or creating a character updates both links.
  const activeCharacterId = loadActiveCharacter()?.id ?? null
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      {wide && <TopNavigation activeCharacterId={activeCharacterId} />}
      <Box component="main" sx={{ flexGrow: 1, px: 2, py: 3 }}>
        <Outlet />
      </Box>
      {!wide && <BottomNavigationBar activeCharacterId={activeCharacterId} />}
    </Box>
  )
}
