import { useCallback, useEffect, useRef } from 'react'
import { useConfirm } from '../ConfirmDialog/ConfirmDialog'

/** What {@link useLeaveGuard} takes. */
export interface LeaveGuardOptions {
  /**
   * There is something to lose. Pass a function when the answer is kept somewhere that changes without a render, such
   * as a ref or a store: it's asked at the moment of leaving.
   */
  changed: boolean | (() => boolean)
  /** What changed: "You changed the name and the usual start." */
  message: string
  /**
   * Saves it. Resolve `false` when it can't be saved as it stands, such as when a field needs fixing: the person then
   * stays on the form, which should show what's wrong. If it rejects, the dialog stays open and says so.
   */
  onSave: () => Promise<unknown>
  /** They chose to keep editing. */
  onStay?: () => void
}

/** What {@link useLeaveGuard} returns. Both stay the same between renders. */
export interface LeaveGuard {
  /** Resolves `true` when it's fine to go: nothing has changed, or they saved or discarded it. Asks if it has to. */
  mayLeave: () => Promise<boolean>
  /** Leaves without asking, such as after saving or deleting: `leave(() => navigate({ to: '/jobs' }))`. */
  leave: (go: () => void) => void
}

/**
 * Asks before someone leaves a form with unsaved changes: Save, Discard changes or Keep editing. With nothing changed
 * they just leave. Closing or reloading the tab shows the browser's own warning.
 *
 * It asks; the router does the stopping. Needs a `ConfirmDialogProvider`.
 *
 * @example
 * ```tsx
 * const guard = useLeaveGuard({ changed, message: 'You changed the name and the usual start.', onSave: save })
 * // TanStack Router. The guard has its own warning for closing the tab, so turn the router's off.
 * useBlocker({ shouldBlockFn: async () => !(await guard.mayLeave()), enableBeforeUnload: false })
 * ```
 */
export const useLeaveGuard = (options: LeaveGuardOptions): LeaveGuard => {
  const confirm = useConfirm()
  const latest = useRef(options)
  const leaving = useRef(false)

  const isChanged = useCallback(() => {
    const { changed } = latest.current
    return !leaving.current && (typeof changed === 'function' ? changed() : changed)
  }, [])

  useEffect(() => {
    latest.current = options
    // Saved or put back, and still here: the next change is worth asking about again
    const { changed } = options
    if (!(typeof changed === 'function' ? changed() : changed)) leaving.current = false
  })

  // Only while it may be needed: a page that listens for this can't be kept for a quick Back in some browsers
  const listens = options.changed !== false
  useEffect(() => {
    if (!listens) return
    const warn = (event: BeforeUnloadEvent) => {
      if (isChanged()) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [listens, isChanged])

  const mayLeave = useCallback(async () => {
    if (!isChanged()) return true
    let saved = true
    let discarded = false
    const confirmed = await confirm({
      title: 'Save your changes?',
      message: [latest.current.message],
      confirmLabel: 'Save',
      cancelLabel: 'Keep editing',
      failedMessage: 'Couldn’t save. What you typed is still here.',
      onConfirm: async () => { saved = (await latest.current.onSave()) !== false },
      alternative: { label: 'Discard changes', tone: 'danger', onPress: () => { discarded = true } },
    })
    if (discarded || (confirmed && saved)) return true
    latest.current.onStay?.()
    return false
  }, [confirm, isChanged])

  const leave = useCallback((go: () => void) => {
    leaving.current = isChanged()
    go()
  }, [isChanged])

  return { mayLeave, leave }
}
