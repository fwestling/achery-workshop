import { createContext, useContext, type ReactNode } from 'react'

const RowListContext = createContext(false)

/** Props for the {@link RowList} component. */
export interface RowListProps {
  /** `ListRow`s, or components that each render one, and nothing else. */
  children: ReactNode
  className?: string
}

/**
 * A block of `ListRow`s that come from components of the app's own. Screen readers announce a list and how many there
 * are, and there is a hairline between the rows, however deep in each component the row is.
 *
 * A `Section` with `ListRow`s put straight into it does this by itself, and so does a `Table` that becomes rows.
 *
 * @example
 * ```tsx
 * <Section title="Items">
 *   <RowList>{items.map((item) => <ItemRow key={item.id} item={item} />)}</RowList>
 * </Section>
 * ```
 */
export const RowList = ({ className, children }: RowListProps) => (
  <RowListContext.Provider value={true}>
    <div role="list" data-achery-rows="" className={className}>{children}</div>
  </RowListContext.Provider>
)

/** Whether the row is in a `RowList`. On its own it can't be a list item. */
export const useInRowList = () => useContext(RowListContext)
