import { Fragment, useState, useMemo } from 'react'
import type { ReactNode } from 'react'
import type { SortDirection } from '../../types/components'
import { Glyph } from '../../glyphs/Glyph'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { followLink } from '../../internal/followLink'
import { useLinkComponent, type LinkComponent } from '../../internal/link'
import { PHONE } from '../../theme/breakpoints'
import { Button } from '../Button/Button'
import { Checkbox } from '../Checkbox/Checkbox'
import { ListRow } from '../ListRow/ListRow'
import { RowList } from '../ListRow/RowList'
import { Menu, type MenuItem } from '../Menu/Menu'
import { Skeleton } from '../Skeleton/Skeleton'
import { hidden } from '../../internal/parts.css'
import * as styles from './Table.css'

/** Column definition for the {@link Table} component. */
export interface ColumnDef<T> {
  /** Field key on the row object — used for sorting and as the default cell value. */
  key: string
  /** Column header label. */
  label: string
  /** The column header is a button that cycles asc → desc → unsorted. In a table that starts sorted it never unsorts. */
  sortable?: boolean
  /** Render cell content in monospace — useful for IDs, codes, and measurements. */
  mono?: boolean
  /**
   * Custom cell renderer. Receives the full row object; return any React node.
   * When omitted, falls back to `String(row[key])`.
   */
  render?: (row: T) => ReactNode
  /** CSS width value applied to the column (e.g. `'120px'`, `'20%'`). */
  width?: string
  /** `'end'` lines numbers up on the right. */
  align?: 'end'
  /**
   * Below 600px, each row becomes a `ListRow` when any column has a priority: `1` is its title, `2` its detail (the
   * first two), and `3`, or none, is left out. With no priorities the table scrolls sideways, which is only right when
   * columns are compared with each other.
   */
  priority?: 1 | 2 | 3
}

/** Props for the {@link Table} component. */
export interface TableProps<T extends { [K in string]: unknown }> {
  /** Column configuration array — order determines display order. */
  columns: ColumnDef<T>[]
  /** Array of row data objects. `undefined` while they load, as `loading`. */
  data: T[] | undefined
  /** Returns a stable unique string key for a row — used as the React key and for selection. */
  rowKey: (row: T) => string
  /**
   * The page a row opens. The first cell becomes a real link to it, which is how the keyboard and screen readers reach
   * the row, and pressing anywhere else on the row follows the same link. Selecting text doesn't.
   */
  rowHref?: (row: T) => string
  /** A router's link for `rowHref`. Inside `AppShell` it's the shell's. */
  renderLink?: LinkComponent
  /** What can be done to a row, in a menu behind `more` at its end. */
  rowActions?: (row: T) => MenuItem[]
  /** What a row is called, in "More actions for …" and "Select …". @default the first column's value */
  rowLabel?: (row: T) => string
  /**
   * Adds a column of checkboxes, for when something can be done to several rows at once. Called with the keys that are
   * then selected; the box in the header selects all that are showing.
   */
  onSelectedKeysChange?: (keys: string[]) => void
  /**
   * Set of row keys that are currently selected. Selected rows receive a
   * left accent-coloured rule.
   */
  selectedKeys?: string[]
  /**
   * Called when a row is clicked. Only the mouse can do that: for a row that opens something, use `rowHref`. Receives the row's key and the full row object.
   * When provided, rows become clickable (pointer cursor).
   */
  onRowClick?: (key: string, row: T) => void
  /**
   * Controlled sort column key. Provide alongside `sortDir` and `onSortChange`
   * for fully controlled sort state.
   */
  sortKey?: string
  /** Controlled sort direction. Use with `sortKey`. */
  sortDir?: SortDirection
  /** Initial sort column key for uncontrolled usage. */
  defaultSortKey?: string
  /**
   * Initial sort direction for uncontrolled usage.
   * @default null
   */
  defaultSortDir?: SortDirection
  /**
   * Called when the sort state changes. Receives the column key and new direction.
   * For controlled mode, apply these values to `sortKey`/`sortDir`.
   * For uncontrolled mode, use this for side-effects (analytics, persistence) only.
   */
  onSortChange?: (key: string, dir: SortDirection) => void
  /** Current page index (0-based). Provide with `pageSize` for pagination. */
  pageIndex?: number
  /** Number of rows per page. Enables the pagination row below the table. */
  pageSize?: number
  /** Total row count across all pages — used to compute total page count. */
  totalRows?: number
  /** Called when the user navigates to a new page. */
  onPageChange?: (page: number) => void
  /**
   * Called when the user selects a new page size. Provide alongside `pageSizeOptions`.
   * Caller is responsible for resetting `pageIndex` to 0.
   */
  onPageSizeChange?: (size: number) => void
  /**
   * List of page size options rendered in a selector next to the pagination controls.
   * When omitted, no size selector is shown.
   * @example [25, 50, 100]
   */
  pageSizeOptions?: number[]
  /**
   * Number of page buttons to show either side of the current page.
   * @default 2
   */
  paginationWindow?: number
  /**
   * Fixed height for the table wrapper (e.g. `'600px'`, `'80vh'`). When set, the table
   * wrapper becomes a fixed-height flex column: the header and pagination stay in place
   * and only the body scrolls. When omitted, the table grows with its content.
   */
  height?: string
  /** Content rendered above the table in a toolbar strip. */
  toolbar?: ReactNode
  /** Rendered when `data` is empty, in place of the table body: an `EmptyState` of kind `filtered`. @default "No data." */
  emptyState?: ReactNode
  /** Rendered in place of the table body when the rows couldn't be loaded: an `ErrorState`. Comes before the rest. */
  error?: ReactNode
  /**
   * When true, the table body renders skeleton placeholder rows instead of data.
   * The header, toolbar, and pagination controls remain visible so the layout
   * doesn't jump when data arrives. Row count defaults to `pageSize` (or 10).
   */
  loading?: boolean
  /**
   * 13px text in 32px rows, instead of 14px in 40px. For long reference tables read at a desk.
   * @default false
   */
  dense?: boolean
  className?: string
}

const skeletonWidths = ['75%', '90%', '65%', '85%', '70%', '95%', '60%', '80%']

/** Builds the page number window: always includes 0 and last, current ± window, with nulls for gaps. */
function buildPageWindow(current: number, total: number, window: number): (number | null)[] {
  const pages = new Set<number>()
  pages.add(0)
  pages.add(total - 1)
  for (let i = Math.max(0, current - window); i <= Math.min(total - 1, current + window); i++) {
    pages.add(i)
  }
  const sorted = Array.from(pages).sort((a, b) => a - b)
  const result: (number | null)[] = []
  for (let i = 0; i < sorted.length; i++) {
    const page = sorted[i]!
    if (i > 0 && page - sorted[i - 1]! > 1) result.push(null)
    result.push(page)
  }
  return result
}

/**
 * Data table with sortable columns, row selection, and hybrid controlled/uncontrolled
 * sort state.
 *
 * **Sort modes:**
 * - Uncontrolled: provide `defaultSortKey`/`defaultSortDir`; table manages state internally.
 * - Controlled: provide `sortKey` + `sortDir` + `onSortChange`; caller owns state.
 *
 * Sorting cycles through asc → desc → unsorted on repeated clicks of the same column, and only between asc and desc
 * with a `defaultSortKey` and `defaultSortDir`, so there is always a visible order.
 * Sort is performed client-side via `String.localeCompare` with `numeric: true`.
 *
 * @example
 * ```tsx
 * <Table
 *   columns={[
 *     { key: 'name', label: 'Name', sortable: true },
 *     { key: 'status', label: 'Status', render: r => <Badge tone={r.tone}>{r.status}</Badge> },
 *     { key: 'id', label: 'ID', mono: true, width: '100px' },
 *   ]}
 *   data={recipes}
 *   rowKey={r => r.id}
 *   defaultSortKey="name"
 *   rowHref={r => `/recipes/${r.id}`}
 *   rowActions={r => [{ label: 'Rename', glyph: 'pencil', onPress: () => rename(r) }]}
 * />
 * ```
 */
export function Table<T extends { [K in string]: unknown }>({
  columns,
  data: given,
  rowKey,
  rowHref,
  renderLink,
  rowActions,
  rowLabel,
  onSelectedKeysChange,
  selectedKeys,
  onRowClick,
  sortKey: controlledSortKey,
  sortDir: controlledSortDir,
  defaultSortKey,
  defaultSortDir = null,
  onSortChange,
  pageIndex = 0,
  pageSize,
  totalRows,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions,
  paginationWindow = 2,
  height,
  toolbar,
  emptyState,
  error,
  loading: loadingProp = false,
  dense = false,
  className,
}: TableProps<T>) {
  const phone = useMediaQuery(PHONE)
  const Link = useLinkComponent(renderLink)
  const data = useMemo(() => given ?? [], [given])
  const loading = loadingProp || given === undefined
  const [internalSortKey, setInternalSortKey] = useState<string | null>(defaultSortKey ?? null)
  const [internalSortDir, setInternalSortDir] = useState<SortDirection>(defaultSortDir)

  const isControlled = controlledSortKey !== undefined
  const activeSortKey = isControlled ? (controlledSortKey ?? null) : internalSortKey
  const activeSortDir = isControlled ? (controlledSortDir ?? null) : internalSortDir

  const startsSorted = defaultSortKey !== undefined && defaultSortDir !== null

  const handleSort = (key: string) => {
    let nextDir: SortDirection
    if (activeSortKey === key) {
      nextDir = activeSortDir === 'asc' ? 'desc' : activeSortDir === 'desc' && !startsSorted ? null : 'asc'
    } else {
      nextDir = 'asc'
    }
    const nextKey = nextDir === null ? null : key

    if (!isControlled) {
      setInternalSortKey(nextKey)
      setInternalSortDir(nextDir)
    }
    onSortChange?.(key, nextDir)
  }

  const sortedData = useMemo(() => {
    if (!activeSortKey || !activeSortDir) return data
    return [...data].sort((a, b) => {
      const av = a[activeSortKey]
      const bv = b[activeSortKey]
      const cmp = String(av ?? '').localeCompare(String(bv ?? ''), undefined, { numeric: true })
      return activeSortDir === 'asc' ? cmp : -cmp
    })
  }, [data, activeSortKey, activeSortDir])

  const totalPages = pageSize && totalRows ? Math.ceil(totalRows / pageSize) : null
  const isFirstPage = pageIndex === 0
  const isLastPage = totalPages !== null ? pageIndex >= totalPages - 1 : true

  const selected = new Set(selectedKeys)
  const showing = data.map(rowKey)
  const ticked = showing.filter((key) => selected.has(key)).length
  const selectable = onSelectedKeysChange !== undefined
  const toggle = (key: string) => {
    onSelectedKeysChange?.(selected.has(key) ? [...selected].filter((each) => each !== key) : [...selected, key])
  }
  const toggleAll = () => {
    const shown = new Set(showing)
    onSelectedKeysChange?.(ticked === showing.length ? [...selected].filter((key) => !shown.has(key)) : [...new Set([...selected, ...showing])])
  }
  const labelOf = (row: T) => rowLabel?.(row) ?? String(row[columns[0]?.key ?? ''] ?? '')
  const cellOf = (col: ColumnDef<T>, row: T) => (col.render ? col.render(row) : String(row[col.key] ?? ''))
  const columnCount = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)
  const cellClass = (col: ColumnDef<T>) => [col.mono ? styles.tdMono : styles.td, col.align === 'end' ? styles.end : undefined].filter(Boolean).join(' ')

  const message = error ? (
    <div className={styles.message} role="presentation">{error}</div>
  ) : !loading && data.length === 0 ? (
    emptyState === undefined || typeof emptyState === 'string'
      ? <div className={styles.emptyState}>{emptyState ?? 'No data.'}</div>
      : <div className={styles.message}>{emptyState}</div>
  ) : undefined

  const asRows = phone && columns.some((col) => col.priority !== undefined)
  const titleColumn = columns.find((col) => col.priority === 1)
  const detailColumns = columns.filter((col) => col.priority === 2).slice(0, 2)
  const rows = asRows && (message ?? (loading ? (
    <div>
      {Array.from({ length: pageSize ?? 6 }, (_, i) => (
        <div key={i} className={styles.skeletonRow} aria-hidden="true">
          <Skeleton width={['45%', '70%']} lines={2} />
        </div>
      ))}
    </div>
  ) : (
    <RowList>
      {sortedData.map((row) => {
        const key = rowKey(row)
        const name = labelOf(row)
        return (
          <ListRow
            key={key}
            title={titleColumn && !titleColumn.render ? String(row[titleColumn.key] ?? '') : name}
            detail={detailColumns.map((col, i) => <Fragment key={col.key}>{i > 0 && ' · '}{cellOf(col, row)}</Fragment>)}
            selected={selected.has(key)}
            {...(selectable && { leading: <Checkbox checked={selected.has(key)} onChange={() => toggle(key)} aria-label={`Select ${name}`} /> })}
            {...(rowHref ? { href: rowHref(row) } : onRowClick ? { onPress: () => onRowClick(key, row) } : {})}
            {...(rowActions && { more: rowActions(row) })}
            {...(renderLink && { renderLink })}
          />
        )
      })}
    </RowList>
  )))

  return (
    <div
      className={[asRows ? styles.rowsWrapper : styles.tableWrapper, className].filter(Boolean).join(' ')}
      style={height ? { height, display: 'flex', flexDirection: 'column' } : undefined}
    >
      {toolbar && <div className={styles.toolbar}>{toolbar}</div>}
      {rows || <div
        className={styles.tableScroll}
        style={height ? { flex: 1, overflowY: 'auto', minHeight: 0 } : pageSize && !message ? { minHeight: 37 + pageSize * (dense ? 32 : 40) } : undefined}
      >
      <table className={dense ? `${styles.table} ${styles.tableDense}` : styles.table}>
        <thead className={styles.thead}>
          <tr>
            {selectable && (
              <th className={styles.thSelect} scope="col">
                <Checkbox
                  checked={ticked === 0 ? false : ticked === showing.length ? true : 'indeterminate'}
                  disabled={showing.length === 0}
                  onChange={toggleAll}
                  aria-label="Select all"
                />
              </th>
            )}
            {columns.map(col => (
              <th
                key={col.key}
                scope="col"
                className={[styles.th, col.align === 'end' ? styles.end : undefined].filter(Boolean).join(' ')}
                style={col.width ? { width: col.width } : undefined}
                aria-sort={
                  activeSortKey === col.key
                    ? activeSortDir === 'asc' ? 'ascending' : 'descending'
                    : undefined
                }
              >
                {col.sortable ? (
                  <button
                    type="button"
                    className={styles.sortButton}
                    data-active={(activeSortKey === col.key && activeSortDir !== null) || undefined}
                    onClick={() => handleSort(col.key)}
                  >
                    {col.label}
                    {activeSortKey === col.key && activeSortDir && (
                      <Glyph name={activeSortDir === 'asc' ? 'chevron-up' : 'chevron-down'} size={14} aria-hidden="true" />
                    )}
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
            {rowActions && <th className={styles.thActions} scope="col"><span className={hidden}>Actions</span></th>}
          </tr>
        </thead>
        <tbody>
          {message ? (
            <tr>
              <td colSpan={columnCount} className={styles.messageCell}>{message}</td>
            </tr>
          ) : loading ? (
            Array.from({ length: pageSize ?? 10 }, (_, i) => (
              <tr key={i} className={styles.tr} aria-hidden="true">
                {selectable && <td className={styles.tdSelect} />}
                {columns.map(col => (
                  <td key={col.key} className={cellClass(col)}>
                    <Skeleton width={col.width ? '80%' : skeletonWidths[i % skeletonWidths.length]!} />
                  </td>
                ))}
                {rowActions && <td className={styles.tdActions} />}
              </tr>
            ))
          ) : (
            sortedData.map(row => {
              const key = rowKey(row)
              const isSelected = selected.has(key)
              const name = selectable || rowActions ? labelOf(row) : ''
              return (
                <tr
                  key={key}
                  className={styles.tr}
                  data-selected={isSelected}
                  onClick={rowHref ? followLink : onRowClick ? (e) => {
                    const target = e.target as HTMLElement
                    if (target.closest('a, button, input, select, textarea, [role="checkbox"], [role="button"]')) return
                    onRowClick(key, row)
                  } : undefined}
                  style={onRowClick || rowHref ? { cursor: 'pointer' } : undefined}
                >
                  {selectable && (
                    <td className={styles.tdSelect}>
                      <Checkbox checked={isSelected} onChange={() => toggle(key)} aria-label={`Select ${name}`} />
                    </td>
                  )}
                  {columns.map((col, i) => (
                    <td key={col.key} className={cellClass(col)}>
                      {rowHref && i === 0
                        ? <span data-row-link=""><Link href={rowHref(row)} className={styles.link}>{cellOf(col, row)}</Link></span>
                        : cellOf(col, row)}
                    </td>
                  ))}
                  {rowActions && (
                    <td className={styles.tdActions}>
                      <Menu
                        title={name}
                        items={rowActions(row)}
                        trigger={<Button type="button" variant="ghost" size="sm" glyph="more" aria-label={`More actions for ${name}`} />}
                        {...(renderLink && { renderLink })}
                      />
                    </td>
                  )}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
      </div>}
      {pageSize && totalPages !== null && (
        <div className={styles.pagination}>
          {pageSizeOptions && (
            <select
              className={styles.pageSizeSelect}
              value={pageSize}
              onChange={e => onPageSizeChange?.(Number(e.target.value))}
              aria-label="Rows per page"
            >
              {pageSizeOptions.map(n => (
                <option key={n} value={n}>{n} / page</option>
              ))}
            </select>
          )}
          <div className={styles.paginationControls}>
            <button type="button" className={styles.pageNavButton} onClick={() => onPageChange?.(0)} disabled={isFirstPage} aria-label="First page">«</button>
            <button type="button" className={styles.pageNavButton} onClick={() => onPageChange?.(pageIndex - 1)} disabled={isFirstPage} aria-label="Previous page">‹</button>
            {buildPageWindow(pageIndex, totalPages, paginationWindow).map((entry, i) =>
              entry === null
                ? <span key={`ellipsis-${i}`} className={styles.paginationEllipsis}>…</span>
                : <button
                    type="button"
                    key={entry}
                    className={entry === pageIndex ? styles.pageButtonActive : styles.pageButton}
                    onClick={() => onPageChange?.(entry)}
                    aria-label={`Page ${entry + 1}`}
                    aria-current={entry === pageIndex ? 'page' : undefined}
                  >
                    {entry + 1}
                  </button>
            )}
            <button type="button" className={styles.pageNavButton} onClick={() => onPageChange?.(pageIndex + 1)} disabled={isLastPage} aria-label="Next page">›</button>
            <button type="button" className={styles.pageNavButton} onClick={() => onPageChange?.(totalPages - 1)} disabled={isLastPage} aria-label="Last page">»</button>
          </div>
        </div>
      )}
    </div>
  )
}
