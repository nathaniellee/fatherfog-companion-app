import { type PointerEvent, type SyntheticEvent, useCallback, useEffect, useRef } from 'react'

/** Hold duration before a press counts as a long-press. */
export const LONG_PRESS_MS = 450
/** Finger/mouse travel (px) that cancels a pending long-press (e.g. scrolling). */
const MOVE_TOLERANCE_PX = 10

/**
 * Press-and-hold detection built on pointer events (works on iOS Safari).
 *
 * Spread `handlers` on the pressable element. After a long-press fires, the
 * click/change that follows the release must not toggle anything: call
 * `consumeLongPress()` in that handler and bail out when it returns true.
 */
export function useLongPress(onLongPress: () => void) {
  const timer = useRef<number | undefined>(undefined)
  const origin = useRef<{ x: number; y: number } | null>(null)
  const triggered = useRef(false)

  const cancel = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = undefined
    origin.current = null
  }, [])

  useEffect(() => cancel, [cancel])

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    triggered.current = false
    origin.current = { x: event.clientX, y: event.clientY }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      triggered.current = true
      origin.current = null
      onLongPress()
    }, LONG_PRESS_MS)
  }

  const onPointerMove = (event: PointerEvent) => {
    const start = origin.current
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > MOVE_TOLERANCE_PX) {
      cancel()
    }
  }

  /** Returns true (once) if the current click is the release of a long-press. */
  const consumeLongPress = () => {
    const was = triggered.current
    triggered.current = false
    return was
  }

  /** Swallows the click that ends a long-press so no checkbox/label activation happens. */
  const onClickCapture = (event: SyntheticEvent) => {
    if (triggered.current) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return {
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: cancel,
      onPointerLeave: cancel,
      onPointerCancel: cancel,
      onClickCapture,
      // Android Chrome opens a context menu on long-press; iOS uses the callout CSS below.
      onContextMenu: (event: SyntheticEvent) => event.preventDefault(),
    },
    consumeLongPress,
  }
}

/** Blocks native text selection and the iOS link/selection callout on long-press. */
export const NO_TOUCH_CALLOUT_SX = {
  userSelect: 'none',
  WebkitUserSelect: 'none',
  WebkitTouchCallout: 'none',
} as const
