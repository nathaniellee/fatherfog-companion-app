import { createTheme } from '@mui/material/styles'

/** Minimum tap target for every interactive control (48×48px). */
export const MIN_TOUCH_TARGET_PX = 48

/** Mobile-first column width for the wizard step card (all viewports). */
export const APP_MAX_WIDTH_PX = 430

/** Wider column for the step tracker on `sm+` so labels never wrap or cramp. */
export const TRACKER_MAX_WIDTH_PX = 680

/** Number size shared by the Stat/Save badges and the Health/Hope pills. */
export const VALUE_FONT_PX = 28

/** Diameter of a circular value badge; fits the ring closely around a three-digit value. */
export const BADGE_SIZE_PX = 64

/** Highlight for the pill half, badge or row around an `InlineEntry`. Hover is skipped on touch, where it sticks. */
export const INLINE_ENTRY_SURFACE_SX = {
  transition: 'background-color 150ms',
  '@media (hover: hover)': { '&:hover': { bgcolor: 'action.hover' } },
  '&:focus-within': { bgcolor: 'action.selected' },
} as const

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2f4a3e', contrastText: '#ffffff' },
    secondary: { main: '#4a6270', contrastText: '#ffffff' },
    success: { main: '#2a6a3a' },
    error: { main: '#b3261e' },
    warning: { main: '#8a5200' },
    info: { main: '#2b5f7d' },
    background: { default: '#f4f6f4', paper: '#ffffff' },
    text: { primary: '#1a1f1c', secondary: '#55605a' },
    divider: 'rgba(26, 31, 28, 0.16)',
    action: {
      active: '#55605a',
      hover: 'rgba(47, 74, 62, 0.04)',
      selected: 'rgba(47, 74, 62, 0.08)',
    },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    button: { fontWeight: 700, letterSpacing: '0.08em' },
  },
  components: {
    MuiButtonBase: {
      styleOverrides: {
        root: { minHeight: MIN_TOUCH_TARGET_PX, minWidth: MIN_TOUCH_TARGET_PX },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: MIN_TOUCH_TARGET_PX, paddingInline: 20 },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { width: MIN_TOUCH_TARGET_PX, height: MIN_TOUCH_TARGET_PX },
      },
    },
    MuiStepIcon: {
      styleOverrides: {
        // Upcoming steps: MUI's default grey is too light behind the white step number.
        root: { '&:not(.Mui-active):not(.Mui-completed)': { color: '#6b756f' } },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: { minHeight: MIN_TOUCH_TARGET_PX },
      },
    },
  },
})
