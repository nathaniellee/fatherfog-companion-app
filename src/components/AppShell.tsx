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
import { NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import { loadCharacters } from '../storage/characterStorage'

const DESTINATIONS = [
  { to: '/characters', label: 'Characters', Icon: GroupsIcon },
  { to: '/dice', label: 'Roll', Icon: CasinoIcon },
] as const

type DestinationPath = (typeof DESTINATIONS)[number]['to']

/** A disabled destination renders as a native disabled button, since a link cannot be disabled. */
const linkProps = (to: DestinationPath, rollDisabled: boolean) =>
  to === '/dice' && rollDisabled ? { disabled: true } : { component: NavLink, to }

interface NavigationProps {
  rollDisabled: boolean
}

/** Top app bar for `sm+`. `NavLink` sets `aria-current` and the `active` class. */
function TopNavigation({ rollDisabled }: NavigationProps) {
  return (
    <AppBar position="sticky" color="default">
      <Toolbar sx={{ gap: 1 }}>
        <Typography sx={{ flexGrow: 1, fontWeight: 700 }}>Fatherfog 0e</Typography>
        <Box component="nav" aria-label="Main" sx={{ display: 'flex', gap: 1 }}>
          {DESTINATIONS.map(({ to, label, Icon }) => (
            <Button
              key={to}
              {...linkProps(to, rollDisabled)}
              color="inherit"
              startIcon={<Icon />}
              sx={{
                color: 'text.secondary',
                '&.active': { color: 'primary.main', bgcolor: 'action.selected' },
              }}
            >
              {label}
            </Button>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  )
}

/** Thumb-reachable bottom bar for phones. */
function BottomNavigationBar({ rollDisabled }: NavigationProps) {
  const { pathname } = useLocation()
  const active = DESTINATIONS.find(({ to }) => pathname === to || pathname.startsWith(`${to}/`))
  return (
    <Paper
      component="nav"
      aria-label="Main"
      square
      elevation={3}
      sx={{ position: 'sticky', bottom: 0, zIndex: 'appBar', pb: 'env(safe-area-inset-bottom)' }}
    >
      <BottomNavigation showLabels value={active?.to ?? null}>
        {DESTINATIONS.map(({ to, label, Icon }) => (
          <BottomNavigationAction
            key={to}
            {...linkProps(to, rollDisabled)}
            value={to}
            label={label}
            icon={<Icon />}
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
  // Re-read on every navigation (`useScrollToTop` subscribes to the location), so creating a character enables Roll.
  const rollDisabled = loadCharacters().length === 0
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      {wide && <TopNavigation rollDisabled={rollDisabled} />}
      <Box component="main" sx={{ flexGrow: 1, px: 2, py: 3 }}>
        <Outlet />
      </Box>
      {!wide && <BottomNavigationBar rollDisabled={rollDisabled} />}
    </Box>
  )
}
