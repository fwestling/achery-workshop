import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { Menu, type MenuItemDef, type MenuSeparator } from '../Menu/Menu'
import type { GlyphName } from '../../types/components'
import * as styles from './Tree.css'

const ITEM = '[role="treeitem"]'

/** Props for the {@link Tree} component. */
export interface TreeProps extends Omit<HTMLAttributes<HTMLUListElement>, 'role'> {
  /** What the tree lists, for screen readers ("Pages"). */
  'aria-label': string
  /** {@link TreeRow}s for the top level. */
  children: ReactNode
}

/**
 * A navigation tree of pages: an ARIA tree of {@link TreeRow}s. Up and Down move between visible rows,
 * Home and End jump to the ends; each row handles Right, Left and Enter itself.
 *
 * @example
 * ```tsx
 * <Tree aria-label="Pages">
 *   <TreeRow label="Rivers" depth={0} expanded={open} onExpandedChange={setOpen} selected onSelect={…}>
 *     <TreeRow label="Kell" depth={1} onSelect={…} />
 *   </TreeRow>
 * </Tree>
 * ```
 */
export function Tree({ children, className, onKeyDown, ...props }: TreeProps) {
  const ref = useRef<HTMLUListElement>(null)

  // Roving tabindex: the selected row is the tree's one tab stop; with none selected, the first row is
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const items = [...root.querySelectorAll<HTMLElement>(ITEM)]
    if (items.length > 0 && !items.some((el) => el.tabIndex === 0)) items[0]!.tabIndex = 0
  })

  const move = (e: KeyboardEvent<HTMLUListElement>) => {
    const root = ref.current
    if (!root) return
    const items = [...root.querySelectorAll<HTMLElement>(ITEM)]
    const current = (e.target as HTMLElement).closest<HTMLElement>(ITEM)
    if (!current || current !== e.target) return
    const i = items.indexOf(current)
    const next =
      e.key === 'ArrowDown' ? items[i + 1]
      : e.key === 'ArrowUp' ? items[i - 1]
      : e.key === 'Home' ? items[0]
      : e.key === 'End' ? items[items.length - 1]
      : undefined
    if (next) {
      e.preventDefault()
      next.focus()
    }
  }

  return (
    <ul
      ref={ref}
      role="tree"
      className={[styles.tree, className].filter(Boolean).join(' ')}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (!e.defaultPrevented) move(e)
      }}
      {...props}
    >
      {children}
    </ul>
  )
}

/** The one inline action a {@link TreeRow} may carry: a constructive one, such as "Add page inside". */
export interface TreeRowAction {
  glyph: GlyphName
  /** Accessible name, e.g. "Add page inside Rivers". */
  label: string
  onClick: () => void
}

/** Props for the {@link TreeRow} component. */
export interface TreeRowProps {
  /** The row's label. A node, so it can become a rename field in place. */
  label: ReactNode
  /** The row's name for screen readers and its action names. Defaults to `label` when that's a string. */
  name?: string
  /** 0 for the top level; indents 16px per level. */
  depth: number
  /** Leading 16px glyph. */
  glyph?: GlyphName
  /** A custom leading node in place of `glyph` (keep it 16px). */
  icon?: ReactNode
  /** Whether the row's children show. Leave undefined for a leaf: it gets a spacer, not a chevron. */
  expanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** The open page. */
  selected?: boolean
  /** Called when the row is clicked or Enter is pressed on it. */
  onSelect?: () => void
  /** At most one inline action (Add inside). Rename, Move and Delete belong in `menu`. */
  action?: TreeRowAction
  /** The "More actions" menu: Rename, Move, Delete (mark it `danger`). */
  menu?: (MenuItemDef | MenuSeparator)[]
  /**
   * Props for the visible row element: drag-and-drop handlers, `draggable`, a `data-` state, a `style` for a
   * drop indicator. Its `className` is added to the row's own.
   */
  rowProps?: HTMLAttributes<HTMLDivElement> & { draggable?: boolean }
  /** Child rows, shown while `expanded`. */
  children?: ReactNode
}

/**
 * One row of a {@link Tree}: a 24px chevron (or spacer), a 16px glyph, the label, and its actions — one
 * inline action plus a "More actions" menu. Actions show on hover, on focus within the row and on the
 * selected row, and always on coarse pointers. Rows are 32px tall (44px on coarse pointers); chevrons and
 * actions are 24 × 24px with 8px between them (44px on coarse pointers).
 */
export function TreeRow({
  label,
  name,
  depth,
  glyph,
  icon,
  expanded,
  onExpandedChange,
  selected = false,
  onSelect,
  action,
  menu,
  rowProps,
  children,
}: TreeRowProps) {
  const rowName = name ?? (typeof label === 'string' ? label : undefined)
  const hasChildren = expanded !== undefined
  const { className: rowClassName, style: rowStyle, ...restRowProps } = rowProps ?? {}

  const onKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.target !== e.currentTarget) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      e.stopPropagation()
      onSelect?.()
    } else if (e.key === 'ArrowRight' && hasChildren) {
      e.preventDefault()
      e.stopPropagation()
      if (!expanded) onExpandedChange?.(true)
      else e.currentTarget.querySelector<HTMLElement>(`:scope > ul > ${ITEM}`)?.focus()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      e.stopPropagation()
      if (hasChildren && expanded) onExpandedChange?.(false)
      else e.currentTarget.parentElement?.closest<HTMLElement>(ITEM)?.focus()
    }
  }

  return (
    <li
      role="treeitem"
      aria-level={depth + 1}
      aria-selected={selected}
      {...(hasChildren ? { 'aria-expanded': expanded } : {})}
      {...(rowName ? { 'aria-label': rowName } : {})}
      tabIndex={selected ? 0 : -1}
      className={styles.item}
      onKeyDown={onKeyDown}
    >
      <div
        {...restRowProps}
        className={[styles.row, rowClassName].filter(Boolean).join(' ')}
        style={{ [styles.DEPTH_PROPERTY]: depth, ...rowStyle } as CSSProperties}
        onClick={(e) => {
          restRowProps.onClick?.(e)
          if (!e.defaultPrevented) onSelect?.()
        }}
      >
        {hasChildren ? (
          <button
            type="button"
            tabIndex={-1}
            className={styles.chevron}
            aria-label={`${expanded ? 'Collapse' : 'Expand'}${rowName ? ` ${rowName}` : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              onExpandedChange?.(!expanded)
            }}
          >
            <Glyph name={expanded ? 'chevron-down' : 'chevron-right'} size={12} aria-hidden="true" />
          </button>
        ) : (
          <span className={styles.chevronSpacer} aria-hidden="true" />
        )}
        {(icon || glyph) && (
          <span className={styles.glyph} aria-hidden="true">
            {icon ?? <Glyph name={glyph!} size={16} />}
          </span>
        )}
        <span className={styles.label}>{label}</span>
        {(action || (menu && menu.length > 0)) && (
          <span className={styles.actions} onClick={(e) => e.stopPropagation()}>
            {action && (
              <button type="button" className={styles.actionButton} aria-label={action.label} title={action.label} onClick={action.onClick}>
                <Glyph name={action.glyph} size={14} aria-hidden="true" />
              </button>
            )}
            {menu && menu.length > 0 && (
              <Menu
                align="start"
                trigger={
                  <button
                    type="button"
                    className={styles.actionButton}
                    aria-label={`More actions${rowName ? ` for ${rowName}` : ''}`}
                    title="More actions"
                  >
                    <Glyph name="more" size={14} aria-hidden="true" />
                  </button>
                }
                items={menu}
              />
            )}
          </span>
        )}
      </div>
      {hasChildren && expanded && children && (
        <ul role="group" className={styles.group}>
          {children}
        </ul>
      )}
    </li>
  )
}
