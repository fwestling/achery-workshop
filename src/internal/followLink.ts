import type { MouseEvent } from 'react'

const CONTROLS = 'a, button, input, select, textarea, label, [role="checkbox"], [role="button"], [role="menuitem"]'

/**
 * For a row that is as good as its link: pressing anywhere in it presses the link, with the same keys held, so a
 * router's link and "open in a new tab" both work. Not when a control was pressed, or the person was selecting text.
 */
export function followLink(event: MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement
  if (event.defaultPrevented || !event.currentTarget.contains(target) || target.closest(CONTROLS)) return
  const selected = window.getSelection()
  if (selected && !selected.isCollapsed && selected.containsNode(target, true)) return
  event.currentTarget.querySelector<HTMLElement>('[data-row-link] a, a[data-row-link]')?.dispatchEvent(
    new window.MouseEvent('click', {
      bubbles: true, cancelable: true,
      ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey, altKey: event.altKey,
    }),
  )
}
