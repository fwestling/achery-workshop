import { createContext, useContext, type ReactNode } from 'react'

const RowListContext = createContext(false)

/** A block of `ListRow`s, which screen readers announce as a list with its length. Put nothing else in it. */
export const RowList = ({ className, children }: { className?: string; children: ReactNode }) => (
  <RowListContext.Provider value={true}>
    <div role="list" className={className}>{children}</div>
  </RowListContext.Provider>
)

/** Whether the row is in a `RowList`. On its own it can't be a list item. */
export const useInRowList = () => useContext(RowListContext)
