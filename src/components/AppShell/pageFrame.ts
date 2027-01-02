import { createContext, useContext, useLayoutEffect, useState } from 'react'
import type { AppShellProps } from './AppShell'

/** What a page asks of the {@link AppShell} around it. Anything left out is as the shell's own props say. */
export type PageFrame = Pick<AppShellProps, 'width' | 'flush' | 'pinned' | 'panel'>

type SetFrame = (id: number, frame: PageFrame | undefined) => void

const SetFrameContext = createContext<SetFrame | null>(null)
export const PageFrameProvider = SetFrameContext.Provider

const KEYS = ['width', 'flush', 'pinned', 'panel'] as const
const same = (a: PageFrame, b: PageFrame) => KEYS.every((key) => a[key] === b[key])

/** The shell's side: what the pages inside it have asked for. */
export const usePageFrames = () => {
  const [frames, setFrames] = useState<ReadonlyMap<number, PageFrame>>(new Map())
  const [set] = useState<SetFrame>(() => (id: number, frame: PageFrame | undefined) => setFrames((was) => {
    const now = was.get(id)
    if (frame ? now && same(now, frame) : !now) return was
    const next = new Map(was)
    if (frame) next.set(id, frame)
    else next.delete(id)
    return next
  }))

  const inOrder = [...frames].sort(([a], [b]) => a - b)
  /** The innermost page that asks for it, and which that is. */
  const asked = <K extends keyof PageFrame>(key: K): { id: number; value: PageFrame[K] } | undefined => {
    const found = inOrder.filter(([, frame]) => frame[key] !== undefined).at(-1)
    return found && { id: found[0], value: found[1][key] }
  }
  return { set, asked }
}

// A parent renders before what is inside it, so the innermost has the highest number
let made = 0

/**
 * Sets the frame around the page that's open, from inside it: how wide it is, its bar for unsaved changes, its side
 * panel. With a router the `AppShell` is in a layout and the page is inside it, so the page can't pass it props.
 *
 * Call it on every render, and it is undone when the page goes. Several can be open at once, such as a page and a form
 * on it: each says only what it needs, and the innermost wins. Outside an `AppShell` it does nothing.
 *
 * `panel` is drawn by the shell, so it can't use a context that the page itself provides.
 *
 * @example
 * ```tsx
 * const ProjectSettings = () => {
 *   usePageFrame({ width: 'text', pinned: changed ? { onSave: save, onDiscard: reset } : undefined })
 *   return <PageHeader title="Settings" />
 * }
 * ```
 */
export const usePageFrame = (frame: PageFrame): void => {
  const set = useContext(SetFrameContext)
  const [id] = useState(() => ++made)
  // After every render, so that Save saves the newest draft. This re-renders the shell but not the page, whose element
  // the shell was given, so it doesn't go round.
  useLayoutEffect(() => set?.(id, frame))
  useLayoutEffect(() => () => set?.(id, undefined), [set, id])
}
