import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { hidden, textButton } from '../../internal/parts.css'
import {
  placeAt, positionAt, shiftOf, stepsFor, toLines, type ReorderGroup, type ReorderItem, type ReorderPlace, type ReorderStep,
} from '../../native/components/reorder'
import { useReorder, type OnReorder } from '../../native/components/useReorder'
import { Button } from '../Button/Button'
import { ListRow } from '../ListRow/ListRow'
import { RowList } from '../ListRow/RowList'
import { Menu } from '../Menu/Menu'
import * as section from '../Section/Section.css'
import { useToast } from '../Toast/Toast'
import * as styles from './ReorderList.css'

export type { ReorderGroup, ReorderItem, ReorderPlace }

/** Props for the {@link ReorderList} component. */
export interface ReorderListProps {
  /** "Reorder tasks". It's the heading when the list has no groups. */
  title: string
  /** Each is a `Section`. Give a single group no title when the list has no groups. */
  groups: ReorderGroup[]
  /** Whether moving into another group changes an item's group. Turn it off where the group isn't theirs to choose. @default true */
  acrossGroups?: boolean
  /**
   * Saves one move. `index` is its place in the group once it has left where it was, and `ids` is that whole group in its
   * new order. If it rejects, the item goes back.
   */
  onMove: OnReorder
  onDone: () => void
  className?: string
}

/** Further than this and a press is a drag. */
const SLOP = 4
/** A pointer this close to an end of what can be seen scrolls it. It reaches past the top bar. */
const EDGE = 88
const EDGE_STEP = 8
const FRAME_MS = 16

interface Drag {
  from: number
  /** Where it would land now. */
  at: number
  height: number
}
/** What a drag needs between renders. Distances are from the top of the list, so they hold while the page scrolls. */
interface Gesture {
  from: number
  at: number
  startY: number
  pointerY: number
  lifted: boolean
  lines: { top: number; height: number }[]
}

/** What scrolls the list: the nearest thing around it that can, or the page. */
const scrollerOf = (node: HTMLElement): Element | null => {
  for (let el = node.parentElement; el && el !== document.body; el = el.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) return el
  }
  return document.scrollingElement
}

/**
 * A list whose rows can be put in a different order. Show it in place of the list's own `Section`s when someone presses
 * "Change order": it is the same rows with a handle on each, and Done in the header. Each move is saved as it lands.
 *
 * Nobody has to drag: pressing a handle offers Move up, Move down, Move to top and Move to bottom, and so does Enter.
 *
 * Needs a `ToastProvider`, to say when a move couldn't be saved.
 *
 * @example
 * ```tsx
 * ordering
 *   ? <ReorderList title="Reorder gifts" groups={[{ items: gifts }]} onMove={(_id, _to, ids) => saveOrder(ids)} onDone={() => setOrdering(false)} />
 *   : <Section title="Gifts" action={{ label: 'Change order', onPress: () => setOrdering(true) }}>…</Section>
 * ```
 */
export function ReorderList({ title, groups: given, acrossGroups = true, onMove, onDone, className }: ReorderListProps) {
  const { toast } = useToast()
  const root = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [said, setSaid] = useState('')
  const { groups, move } = useReorder({
    groups: given, onMove, dragging: drag !== null, announce: setSaid, onFailed: (message) => toast({ title: message, kind: 'failed' }),
  })
  const lines = toLines(groups)
  const headed = lines[0]?.kind === 'group'

  // Moving a row takes focus off its handle, and into another group makes a new one
  const refocus = useRef<string | null>(null)
  useEffect(() => {
    const id = refocus.current
    if (id === null) return
    refocus.current = null
    // After the menu has put focus back where it was
    const timer = setTimeout(() => {
      root.current?.querySelector<HTMLElement>(`[data-handle="${CSS.escape(id)}"]`)?.focus()
    })
    return () => clearTimeout(timer)
  }, [groups])
  const moveTo = (item: ReorderItem, to: ReorderPlace) => {
    refocus.current = item.id
    move(item, to)
  }

  const gesture = useRef<Gesture | null>(null)
  const edgeTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const lineNodes = () => Array.from(root.current?.querySelectorAll<HTMLElement>('[data-line]') ?? [])
  const top = () => root.current?.getBoundingClientRect().top ?? 0

  /** Keeps the row under the pointer, and works out which line it's over. */
  const follow = () => {
    const now = gesture.current
    const own = now?.lines[now.from]
    if (!now || !own) return
    const by = now.pointerY - top() - now.startY
    // Straight onto the element: drawing the whole list at every move would fall behind
    const node = lineNodes()[now.from]
    if (node) node.style.transform = `translateY(${by}px)`
    const at = positionAt(lines, now.from, own.top + own.height / 2 + by, (i) => {
      const other = now.lines[i]
      return other && other.top + other.height / 2
    }, acrossGroups)
    if (at !== now.at) {
      now.at = at
      setDrag({ from: now.from, at, height: own.height })
    }
  }

  const scrollAtEdge = () => {
    const now = gesture.current
    const scroller = root.current && scrollerOf(root.current)
    if (!now || !scroller) return
    const page = scroller === document.scrollingElement
    const box = page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect()
    const by = now.pointerY < box.top + EDGE ? -EDGE_STEP : now.pointerY > box.bottom - EDGE ? EDGE_STEP : 0
    if (!by) return
    const was = scroller.scrollTop
    scroller.scrollTop = was + by
    if (scroller.scrollTop !== was) follow()
  }

  const finish = (save: boolean) => {
    if (edgeTimer.current) clearInterval(edgeTimer.current)
    edgeTimer.current = null
    const now = gesture.current
    gesture.current = null
    if (!now?.lifted) return
    const node = lineNodes()[now.from]
    if (node) node.style.transform = ''
    setDrag(null)
    const line = lines[now.from]
    if (save && line?.kind === 'item') moveTo(line.item, placeAt(lines, now.from, now.at))
  }

  const latest = useRef({ scrollAtEdge, finish })
  useLayoutEffect(() => { latest.current = { scrollAtEdge, finish } })
  useEffect(() => () => { if (edgeTimer.current) clearInterval(edgeTimer.current) }, [])

  // Escape puts it back, and closes nothing that the list is in
  const dragging = drag !== null
  useEffect(() => {
    if (!dragging) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      latest.current.finish(false)
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [dragging])

  const handleProps = (i: number) => ({
    onPress: (event: PointerEvent<HTMLButtonElement>) => {
      gesture.current = { from: i, at: i, startY: event.clientY - top(), pointerY: event.clientY, lifted: false, lines: [] }
    },
    onDrag: (event: PointerEvent<HTMLButtonElement>) => {
      const now = gesture.current
      if (!now) return false
      now.pointerY = event.clientY
      if (!now.lifted) {
        if (Math.abs(event.clientY - top() - now.startY) <= SLOP) return false
        now.lifted = true
        now.lines = lineNodes().map((node) => {
          const box = node.getBoundingClientRect()
          return { top: box.top - top(), height: box.height }
        })
        setDrag({ from: i, at: i, height: now.lines[i]?.height ?? 0 })
        edgeTimer.current = setInterval(() => latest.current.scrollAtEdge(), FRAME_MS)
      }
      follow()
      return true
    },
    onDrop: (save: boolean) => finish(save),
  })

  let next = 0
  return (
    <div ref={root} role="group" aria-label={title} data-dragging={dragging || undefined} className={className}>
      {groups.map((group, g) => {
        const head = headed ? next++ : -1
        return (
          <section key={g} className={section.section}>
            <div
              className={`${section.head} ${styles.line}`}
              data-line={headed ? '' : undefined}
              style={shifted(drag, head)}
            >
              <h2 className={section.title}>{headed ? group.title : title}</h2>
              <span className={section.line} />
              {g === 0 ? (
                <button type="button" className={textButton} onClick={onDone}>Done</button>
              ) : (
                <span className={section.count}>{group.items.length}</span>
              )}
            </div>
            <RowList>
              {group.items.map((item) => {
                const i = next++
                return (
                  <div key={item.id} data-line="" data-lifted={drag?.from === i || undefined} className={styles.line} style={shifted(drag, i)}>
                    <ListRow
                      title={item.title}
                      {...(item.detail && { detail: item.detail })}
                      leading={<Handle item={item} steps={stepsFor(groups, item.id, acrossGroups)} onStep={(step) => moveTo(item, step.to)} {...handleProps(i)} />}
                    />
                  </div>
                )
              })}
            </RowList>
          </section>
        )
      })}
      <div role="status" className={hidden}>{said}</div>
    </div>
  )
}

/** The dragged row has its transform from the pointer, so it isn't given one here. */
const shifted = (drag: Drag | null, i: number) => {
  const by = drag && i >= 0 && i !== drag.from ? shiftOf(i, drag.from, drag.at, drag.height) : 0
  return by ? { transform: `translateY(${by}px)` } : undefined
}

interface HandleProps {
  item: ReorderItem
  steps: ReorderStep[]
  onStep: (step: ReorderStep) => void
  onPress: (event: PointerEvent<HTMLButtonElement>) => void
  /** Whether it's being dragged yet. */
  onDrag: (event: PointerEvent<HTMLButtonElement>) => boolean
  onDrop: (save: boolean) => void
}

const Handle = ({ item, steps, onStep, onPress, onDrag, onDrop }: HandleProps) => {
  const [open, setOpen] = useState(false)
  const dragged = useRef(false)
  return (
    <Menu
      title={item.title}
      align="start"
      open={open}
      onOpenChange={setOpen}
      items={steps.map((step) => ({ label: step.label, glyph: step.glyph, onPress: () => onStep(step) }))}
      trigger={
        <Button
          type="button"
          variant="ghost"
          glyph="drag"
          disabled={steps.length === 0}
          aria-label={`Move ${item.title}`}
          data-handle={item.id}
          className={styles.handle}
          // The menu would open as the button goes down. It waits for a press that wasn't a drag.
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary) return
            event.preventDefault()
            event.currentTarget.focus({ preventScroll: true })
            event.currentTarget.setPointerCapture?.(event.pointerId)
            dragged.current = false
            onPress(event)
          }}
          onPointerMove={(event) => { if (onDrag(event)) dragged.current = true }}
          onPointerUp={() => onDrop(true)}
          onPointerCancel={() => onDrop(false)}
          onClick={(event) => {
            event.preventDefault()
            if (!dragged.current) setOpen(true)
            dragged.current = false
          }}
        />
      }
    />
  )
}
