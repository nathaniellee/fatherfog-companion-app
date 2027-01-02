/**
 * Selects the whole value once focus has settled. Focus from a click arrives on
 * mousedown; selecting while the button is still down puts the pressed pointer on
 * selected text (which can bring up the system menu) and lets a slight drag shrink
 * the selection, so wait for the release.
 */
export function selectAfterFocus(input: HTMLInputElement | HTMLTextAreaElement) {
  const select = () =>
    requestAnimationFrame(() => {
      if (document.activeElement === input) input.select()
    })
  if (input.matches(':active')) window.addEventListener('mouseup', select, { once: true })
  else select()
}
