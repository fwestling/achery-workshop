import * as RadixDropdownMenu from '@radix-ui/react-dropdown-menu'
import { Fragment, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import type { GlyphName } from '../../glyphs/index'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import type { ActionTarget } from '../../internal/ActionButton'
import { useLinkComponent, type LinkComponent } from '../../internal/link'
import { Sheet } from '../../internal/Sheet'
import { PHONE } from '../../theme/breakpoints'
import { buttonMarker } from '../Button/buttonMarker.css'
import * as styles from './Menu.css'

/**
 * One thing a {@link Menu} can do. `onPress` does it; an `href` in its place makes it a link, for anything that opens a
 * page. A native `ActionSheetItem` fits here too, so both can use one list.
 */
export type MenuAction = ActionTarget & {
  /** A verb, in sentence case: "Rename". End it with "…" when something will be asked first. */
  label: string
  /** Either every item in a group has one, or none does. */
  glyph?: GlyphName
  /** The keys that do the same, to show on the right: "⌘N". It doesn't bind them. */
  shortcut?: string
  /** For deleting. Goes last, and gets a hairline above it. */
  tone?: 'danger'
  /** Why it can't be done now, which shows under the label. Leave the item out unless people would look for it. */
  disabled?: string
}

/** Actions under a small heading. A hairline separates it from what is around it. */
export interface MenuGroup {
  group: string
  items: MenuAction[]
}

/** What goes in a {@link Menu}, and in every `more` and `rowActions`. */
export type MenuItem = MenuAction | MenuGroup

/** An item with an `id`. {@link MenuAction} is the shorter form, and has shortcuts, groups and reasons. */
export interface MenuItemDef {
  /** Unique key for this item. */
  id: string
  /** Display label. */
  label: ReactNode
  /** Optional glyph shown before the label. */
  glyph?: GlyphName
  /** Called when the item is selected. */
  onSelect: () => void
  /** When true, the item is visible but not selectable. */
  disabled?: boolean
  /** Renders the item with danger (destructive action) styling. */
  danger?: boolean
}

/** Renders a horizontal rule between groups of items. */
export interface MenuSeparator {
  type: 'separator'
  id: string
}

/** Props for the {@link Menu} component. */
export interface MenuProps {
  /**
   * Element that opens the menu when clicked. Rendered as a Radix `asChild`
   * trigger — pass any single React element (e.g. a {@link Button}).
   */
  trigger: ReactNode
  /** What it offers, in order: about eight at most. */
  items: (MenuItem | MenuItemDef | MenuSeparator)[]
  /** The thing it acts on, such as "Kell crossing": the title of the sheet it opens as below 600px. @default 'Actions' */
  title?: string
  /** Above the items, and not one of them: who is signed in, for an account menu. */
  header?: ReactNode
  /** Preferred side to open the menu relative to the trigger. */
  side?: 'top' | 'bottom' | 'left' | 'right'
  /** Alignment of the menu relative to the trigger. */
  align?: 'start' | 'center' | 'end'
  /** A router's link for the items with an `href`. Inside `AppShell` it's the shell's. */
  renderLink?: LinkComponent
  /** Whether it's open, for a trigger that decides for itself when to open it. Otherwise it keeps track of its own. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

interface Row {
  key: string
  label: ReactNode
  glyph: GlyphName | undefined
  shortcut: string | undefined
  danger: boolean
  disabled: boolean
  reason: string | undefined
  /** Where it goes, unless it's off. */
  href: string | undefined
  run: (() => void) | undefined
}
interface Block {
  heading?: string
  rows: Row[]
}

const rowOf = (item: MenuAction | MenuItemDef, key: string): Row =>
  'onSelect' in item
    ? {
        key: item.id, label: item.label, glyph: item.glyph, shortcut: undefined, danger: item.danger ?? false,
        disabled: item.disabled ?? false, reason: undefined, href: undefined, run: item.onSelect,
      }
    : {
        key, label: item.label, glyph: item.glyph, shortcut: item.shortcut, danger: item.tone === 'danger',
        disabled: item.disabled !== undefined, reason: item.disabled,
        href: item.disabled === undefined ? item.href : undefined, run: item.onPress,
      }

/** The list as blocks with a hairline between them: at each group, each separator, and before a `tone: 'danger'`. */
const blocksOf = (items: MenuProps['items']): Block[] => {
  const blocks: Block[] = []
  let open: Block | undefined
  const add = (row: Row) => {
    if (!open) blocks.push((open = { rows: [] }))
    open.rows.push(row)
  }
  items.forEach((item, i) => {
    if ('type' in item) open = undefined
    else if ('group' in item) {
      blocks.push({ heading: item.group, rows: item.items.map((action, j) => rowOf(action, `${i}-${j}`)) })
      open = undefined
    } else {
      if (!('onSelect' in item) && item.tone === 'danger' && !open?.rows.at(-1)?.danger) open = undefined
      add(rowOf(item, String(i)))
    }
  })
  return blocks.filter((block) => block.rows.length > 0)
}

/**
 * A dropdown of actions on one thing, built on Radix DropdownMenu. Arrows move, typing a letter jumps, Enter chooses,
 * and Escape closes it and gives focus back. Renders into a portal so it appears above all content regardless of
 * overflow constraints.
 *
 * Below 600px it opens as a sheet across the bottom of the window.
 *
 * @example
 * ```tsx
 * <Menu
 *   title="Kell crossing"
 *   trigger={<Button variant="ghost" glyph="more" aria-label="More actions for Kell crossing" />}
 *   items={[
 *     { label: 'Rename', glyph: 'pencil', onPress: rename },
 *     { label: 'Move…', glyph: 'arrow-right', onPress: move },
 *     { label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: remove },
 *   ]}
 * />
 * ```
 */
export function Menu({ trigger, items, title = 'Actions', header, side = 'bottom', align = 'end', renderLink, open: given, onOpenChange, className }: MenuProps) {
  const [own, setOwn] = useState(false)
  const open = given ?? own
  const setOpen = (next: boolean) => {
    setOwn(next)
    onOpenChange?.(next)
  }
  const phone = useMediaQuery(PHONE)
  const Link = useLinkComponent(renderLink)
  const blocks = blocksOf(items)
  if (phone) return <MenuSheet trigger={trigger} title={title} header={header} blocks={blocks} Link={Link} open={open} setOpen={setOpen} />

  return (
    <RadixDropdownMenu.Root open={open} onOpenChange={setOpen}>
      <RadixDropdownMenu.Trigger asChild>
        {trigger as ReactElement}
      </RadixDropdownMenu.Trigger>

      <RadixDropdownMenu.Portal>
        <RadixDropdownMenu.Content
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className={[styles.content, className].filter(Boolean).join(' ')}
        >
          {header && <div className={styles.header}>{header}</div>}
          {blocks.map((block, i) => (
            <Fragment key={i}>
              {(i > 0 || header) && <RadixDropdownMenu.Separator className={styles.separator} />}
              <RadixDropdownMenu.Group>
                {block.heading && (
                  <RadixDropdownMenu.Label className={styles.groupLabel}>{block.heading}</RadixDropdownMenu.Label>
                )}
                {block.rows.map((row) => {
                  const content = (
                    <>
                      {row.glyph && <Glyph name={row.glyph} size={16} className={styles.itemGlyph} aria-hidden="true" />}
                      <RowLabel row={row} />
                      {row.shortcut && <span className={styles.shortcut}>{row.shortcut}</span>}
                    </>
                  )
                  return (
                    <RadixDropdownMenu.Item
                      key={row.key}
                      // One with a reason can still be reached, so the reason can be read
                      disabled={row.disabled && !row.reason}
                      aria-disabled={row.disabled || undefined}
                      data-off={row.disabled || undefined}
                      onSelect={(event) => {
                        if (row.disabled) event.preventDefault()
                        else row.run?.()
                      }}
                      className={rowClass(styles.item, row)}
                      asChild={row.href !== undefined}
                    >
                      {row.href !== undefined ? <Link href={row.href}>{content}</Link> : content}
                    </RadixDropdownMenu.Item>
                  )
                })}
              </RadixDropdownMenu.Group>
            </Fragment>
          ))}
        </RadixDropdownMenu.Content>
      </RadixDropdownMenu.Portal>
    </RadixDropdownMenu.Root>
  )
}

/** `buttonMarker` keeps the theme's underline for links in text off one that is a row. */
const rowClass = (base: string, row: Row) =>
  [base, row.danger ? styles.itemDanger : '', row.href !== undefined ? buttonMarker : ''].filter(Boolean).join(' ')

const RowLabel = ({ row }: { row: Row }) =>
  row.reason ? (
    <span className={styles.itemText}>
      {row.label}
      <span className={styles.reason}>{row.reason}</span>
    </span>
  ) : (
    <>{row.label}</>
  )

const MenuSheet = ({ trigger, title, header, blocks, Link, open, setOpen }: {
  trigger: ReactNode
  title: string
  header: ReactNode
  blocks: Block[]
  Link: LinkComponent | 'a'
  open: boolean
  setOpen: (open: boolean) => void
}) => {
  // Done once the sheet has closed, so a dialog it opens gives focus back to the button and not to a row that has gone
  const chosen = useRef<(() => void) | null>(null)
  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      title={title}
      trigger={trigger}
      onClosed={() => {
        const run = chosen.current
        chosen.current = null
        run?.()
      }}
    >
      {header && <div className={styles.sheetHeader}>{header}</div>}
      {blocks.map((block, i) => (
        <div
          key={i}
          className={styles.sheetBlock}
          role="group"
          aria-label={block.heading}
          onClick={(event) => { if ((event.target as Element).closest('a')) setOpen(false) }}
        >
          {block.heading && <div className={styles.sheetLabel} aria-hidden="true">{block.heading}</div>}
          {block.rows.map((row) => row.href !== undefined ? (
            <Link key={row.key} href={row.href} className={rowClass(styles.sheetRow, row)}>
              {row.glyph && <Glyph name={row.glyph} size={20} className={styles.itemGlyph} aria-hidden="true" />}
              <RowLabel row={row} />
            </Link>
          ) : (
            <button
              key={row.key}
              type="button"
              aria-disabled={row.disabled || undefined}
              data-off={row.disabled || undefined}
              className={rowClass(styles.sheetRow, row)}
              onClick={() => {
                if (row.disabled) return
                chosen.current = row.run ?? null
                setOpen(false)
              }}
            >
              {row.glyph && <Glyph name={row.glyph} size={20} className={styles.itemGlyph} aria-hidden="true" />}
              <RowLabel row={row} />
            </button>
          ))}
        </div>
      ))}
    </Sheet>
  )
}
