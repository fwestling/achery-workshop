export interface ReorderItem {
  id: string
  title: string
  /** One line under the title. */
  detail?: string
}

export interface ReorderGroup {
  title?: string
  items: ReorderItem[]
}

/** A group, and a place in it once the item has left where it was. */
export interface ReorderPlace {
  group: number
  index: number
}

export type ReorderLine = { kind: 'group'; group: number } | { kind: 'item'; group: number; index: number; item: ReorderItem }

/** The list as it's drawn: a line for each group's header, then its items. One unnamed group has no header. */
export const toLines = (groups: ReorderGroup[]): ReorderLine[] => {
  const headed = groups.length > 1 || groups[0]?.title !== undefined
  return groups.flatMap((group, g) => [
    ...(headed ? [{ kind: 'group' as const, group: g }] : []),
    ...group.items.map((item, index) => ({ kind: 'item' as const, group: g, index, item })),
  ])
}

export const findItem = (groups: ReorderGroup[], id: string): ReorderPlace | undefined => {
  for (const [group, { items }] of groups.entries()) {
    const index = items.findIndex((item) => item.id === id)
    if (index >= 0) return { group, index }
  }
  return undefined
}

export const moveItem = (groups: ReorderGroup[], id: string, to: ReorderPlace): ReorderGroup[] => {
  const from = findItem(groups, id)
  const item = from && groups[from.group]?.items[from.index]
  if (!item) return groups
  return groups.map((group, g) => {
    if (g !== from.group && g !== to.group) return group
    const items = group.items.filter((other) => other.id !== id)
    if (g === to.group) items.splice(to.index, 0, item)
    return { ...group, items }
  })
}

/** The place a line dropped at position `at` lands in, counting lines after it has been lifted out. */
export const placeAt = (lines: ReorderLine[], from: number, at: number): ReorderPlace => {
  const before = lines.filter((_, i) => i !== from).slice(0, at)
  const header = before.map((line) => line.kind).lastIndexOf('group')
  const group = header < 0 ? 0 : before[header]!.group
  return { group, index: before.length - header - 1 }
}

/** The first and last positions a line may be dropped at: below the first header, or inside its own group. */
export const dropRange = (lines: ReorderLine[], from: number, acrossGroups: boolean): [number, number] => {
  const line = lines[from]
  const headed = lines[0]?.kind === 'group'
  if (acrossGroups || !line) return [headed ? 1 : 0, lines.length - 1]
  const own = lines.flatMap((other, i) => (other.kind === 'item' && other.group === line.group ? [i] : []))
  return [own[0] ?? from, own.at(-1) ?? from]
}

/** The position a line dragged to `centre` would land at: past each line whose middle it has crossed. */
export const positionAt = (
  lines: ReorderLine[], from: number, centre: number, middleOf: (i: number) => number | undefined, acrossGroups: boolean,
): number => {
  let at = from
  lines.forEach((_, i) => {
    const middle = middleOf(i)
    if (middle === undefined || i === from) return
    if (i < from && centre < middle) at -= 1
    if (i > from && centre > middle) at += 1
  })
  const [first, last] = dropRange(lines, from, acrossGroups)
  return Math.min(last, Math.max(first, at))
}

/** How far line `i` moves, to make room for one this tall where it would land. */
export const shiftOf = (i: number, from: number, at: number, height: number): number => {
  if (i < from && i >= at) return height
  if (i > from && i <= at) return -height
  return 0
}

export interface ReorderStep {
  label: string
  glyph: 'arrow-up' | 'arrow-down' | 'chevron-up' | 'chevron-down'
  to: ReorderPlace
}

/** The moves that can be made without dragging. Up from the top of a group goes to the end of the one above. */
export const stepsFor = (groups: ReorderGroup[], id: string, acrossGroups: boolean): ReorderStep[] => {
  const at = findItem(groups, id)
  if (!at) return []
  const { group, index } = at
  const last = groups[group]!.items.length - 1
  const above = acrossGroups ? groups[group - 1] : undefined
  const below = acrossGroups ? groups[group + 1] : undefined
  const up = index > 0 ? { group, index: index - 1 } : above && { group: group - 1, index: above.items.length }
  const down = index < last ? { group, index: index + 1 } : below && { group: group + 1, index: 0 }
  return [
    ...(up ? [{ label: 'Move up', glyph: 'arrow-up' as const, to: up }] : []),
    ...(down ? [{ label: 'Move down', glyph: 'arrow-down' as const, to: down }] : []),
    ...(index > 0 ? [{ label: 'Move to top', glyph: 'chevron-up' as const, to: { group, index: 0 } }] : []),
    ...(index < last ? [{ label: 'Move to bottom', glyph: 'chevron-down' as const, to: { group, index: last } }] : []),
  ]
}
