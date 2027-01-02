import { useCallback } from 'react'
import { useToast } from './Toast'

/** What {@link useUndoToast} shows. */
export interface UndoToastOptions {
  /** Names what went: "“Mia’s birthday” deleted", or "Moved 3 items to the trash". */
  message: string
  /** Puts it back exactly where it was. It has to work even when the delete has already synced. */
  onUndo: () => Promise<unknown>
  /** When `onUndo` rejects: say so, and leave a way back. @default "Couldn’t put it back. It’s in the trash." */
  failedMessage?: string
}

/**
 * A toast that says what was just removed and offers to put it back, for anything that is kept for a while: do it at
 * once, and don't ask first. For what can't be undone, use `useConfirm`, and never offer Undo.
 *
 * It stays 6 seconds, and for as long as it's pointed at or has the focus. Needs a `ToastProvider`.
 *
 * @example
 * ```tsx
 * const undoToast = useUndoToast()
 * const remove = async () => {
 *   await trash(item.id)
 *   undoToast({ message: `“${item.name}” deleted`, onUndo: () => restore(item.id) })
 * }
 * ```
 */
export const useUndoToast = () => {
  const { toast } = useToast()
  return useCallback(
    ({ message, onUndo, failedMessage = 'Couldn’t put it back. It’s in the trash.' }: UndoToastOptions) =>
      toast({
        title: message,
        action: { label: 'Undo', onPress: () => onUndo().catch(() => toast({ title: failedMessage, kind: 'failed' })) },
      }),
    [toast],
  )
}
