// v-dialog="close" on a modal container: focus handling and Escape for dialogs.
// A falsy value switches it off, for containers that stay mounted (phone drawer).

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

// open dialogs, the topmost one last
const openDialogs = []

function onKeydown(event) {
  const dialog = openDialogs[openDialogs.length - 1]

  if (event.key === 'Escape') {
    event.preventDefault()
    dialog.close()
    return
  }
  if (event.key !== 'Tab') return

  const focusable = [...dialog.element.querySelectorAll(FOCUSABLE)]
    .filter(element => element.getClientRects().length > 0)
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement
  const isOutside = !dialog.element.contains(active)

  if (event.shiftKey && (isOutside || active === first || active === dialog.element)) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && (isOutside || active === last)) {
    event.preventDefault()
    first?.focus()
  }
}

function open(element, close) {
  openDialogs.push({ element, close, previousFocus: document.activeElement })
  if (openDialogs.length === 1) document.addEventListener('keydown', onKeydown)
  element.setAttribute('tabindex', '-1')
  element.focus()
}

function closeDialog(element) {
  const index = openDialogs.findIndex(dialog => dialog.element === element)
  if (index === -1) return

  const [dialog] = openDialogs.splice(index, 1)
  if (openDialogs.length === 0) document.removeEventListener('keydown', onKeydown)
  dialog.previousFocus?.focus()
}

export default {
  mounted(element, { value }) {
    if (value) open(element, value)
  },
  updated(element, { value }) {
    const dialog = openDialogs.find(entry => entry.element === element)
    if (!value) closeDialog(element)
    else if (dialog) dialog.close = value
    else open(element, value)
  },
  unmounted: closeDialog
}
