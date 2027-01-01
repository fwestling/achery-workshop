import { useCallback, useEffect, useState } from 'react'
import { useConfirm } from '../components/ConfirmDialog'

export interface LeaveGuardOptions {
  /** There is something to lose. */
  changed: boolean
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

export interface LeaveGuard {
  /** The first argument to `usePreventRemove`. */
  blocked: boolean
  /** The second. */
  onBlocked: (event: { repeat: () => void }) => void
  /** Leaves without asking, such as after saving: `leave(() => router.back())`. */
  leave: (go: () => void) => void
}

/**
 * Asks before someone leaves a form with unsaved changes, by Back, the back gesture or the tab bar: Save, Discard
 * changes or Keep editing. With nothing changed they just leave.
 *
 * It asks; Expo Router's `usePreventRemove` does the stopping. Needs a `ConfirmDialogProvider`.
 *
 * @example
 * ```tsx
 * const guard = useLeaveGuard({ changed, message: 'You changed the name and the usual start.', onSave: save })
 * usePreventRemove(guard.blocked, guard.onBlocked)
 * ```
 */
export const useLeaveGuard = ({ changed, message, onSave, onStay }: LeaveGuardOptions): LeaveGuard => {
  const confirm = useConfirm()
  const [leaving, setLeaving] = useState(false)
  // Saved or put back, and still here: the next change is worth asking about again
  useEffect(() => { if (!changed) setLeaving(false) }, [changed])

  const leave = useCallback((go: () => void) => {
    setLeaving(true)
    go()
  }, [])

  const onBlocked = ({ repeat }: { repeat: () => void }) => {
    let saved = true
    let discarded = false
    void confirm({
      title: 'Save your changes?',
      message: [message],
      confirmLabel: 'Save',
      cancelLabel: 'Keep editing',
      failedMessage: 'Couldn’t save. What you typed is still here.',
      onConfirm: async () => { saved = (await onSave()) !== false },
      alternative: {
        label: 'Discard changes',
        tone: 'danger',
        onPress: () => {
          discarded = true
          leave(repeat)
        },
      },
    }).then((confirmed) => {
      if (confirmed && saved) leave(repeat)
      else if (!discarded) onStay?.()
    })
  }

  return { blocked: changed && !leaving, onBlocked, leave }
}
