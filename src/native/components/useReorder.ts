import { useEffect, useRef, useState } from 'react'
import { findItem, moveItem, type ReorderGroup, type ReorderItem, type ReorderPlace } from './reorder'

/**
 * Saves one move. `index` is its place in the group once it has left where it was, and `ids` is that whole group in its
 * new order. If it rejects, the item goes back.
 */
export type OnReorder = (id: string, to: ReorderPlace, ids: string[]) => Promise<unknown> | void

interface Options {
  groups: ReorderGroup[]
  onMove: OnReorder
  /** A row is being dragged, so nothing may change under it. */
  dragging: boolean
  /** Says where it is now: "Order brass screws, 1 of 3". */
  announce: (message: string) => void
  /** Says that it couldn't be saved, and has gone back. */
  onFailed: (message: string) => void
}

/** The order as it's shown, which is ahead of the app's until each move has been saved. Shared by the web and phones. */
export const useReorder = ({ groups: given, onMove, dragging, announce, onFailed }: Options) => {
  const [groups, setGroups] = useState(given)
  const [saving, setSaving] = useState(0)
  // The app's own copy wins once nothing is waiting to be saved
  const signature = JSON.stringify(given.map((group) => [group.title, group.items.map(({ id, title, detail }) => [id, title, detail])]))
  const taken = useRef(signature)
  useEffect(() => {
    if (saving || dragging || taken.current === signature) return
    taken.current = signature
    setGroups(given)
  }, [saving, dragging, signature, given])

  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const move = (item: ReorderItem, to: ReorderPlace) => {
    const from = findItem(groups, item.id)
    if (!from || (from.group === to.group && from.index === to.index)) return
    const next = moveItem(groups, item.id, to)
    setGroups(next)
    const group = next[to.group]!
    const ids = group.items.map(({ id }) => id)
    announce(`${item.title}, ${to.index + 1} of ${ids.length}${from.group !== to.group && group.title ? ` in ${group.title}` : ''}`)
    setSaving((count) => count + 1)
    // One at a time, so they reach the server in the order they were made
    queue.current = queue.current
      .then(() => onMove(item.id, to, ids))
      .catch(() => {
        setGroups((now) => moveItem(now, item.id, from))
        onFailed(`Couldn’t move “${item.title}”. It’s back where it was.`)
      })
      .finally(() => setSaving((count) => count - 1))
  }

  return { groups, move }
}
