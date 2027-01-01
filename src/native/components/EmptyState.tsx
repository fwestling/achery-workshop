import { spacing } from 'achery-ui/tokens'
import type { GlyphName } from '../../types/components'
import { useTheme } from '../theme/ThemeContext'
import { Button } from './Button'
import { LinkButton } from './LinkButton'
import { StateMessage } from './StateMessage'

export type EmptyStateProps =
  | {
      /** Nothing yet. Hide the header's action, the filters and the search field, so the button is the one thing to press. */
      kind: 'firstRun'
      /** The app's own marginalia glyph. */
      glyph: GlyphName
      /** "No tasks yet" */
      title: string
      /** What happens after adding one. */
      hint: string
      /** Leave it out where a pinned action already adds things. */
      action?: { label: string; onPress: () => void }
      /** Adds a "Take the tour" link. */
      onTour?: () => void
    }
  | {
      /** Nothing matches a search or filter. The controls stay. */
      kind: 'filtered'
      /** What was searched for: "Nothing matches “lathe”". */
      query?: string
      /** For a filter with no query: "No paused tasks". */
      title?: string
      /** What was searched: "Searched all 48 tasks." */
      hint: string
      /** Clears the search, or shows everything when there is no `query`. */
      onClear: () => void
    }

/**
 * What a list shows when it has no rows, in two kinds that mustn't be confused: nothing yet, and nothing
 * matches. A failed load is neither: use `ErrorState`, and never show `firstRun` before the first load is done.
 *
 * @example
 * ```tsx
 * <EmptyState kind="firstRun" glyph="sprig" title="No tasks yet" hint="Add one and it shows up here on the day it’s due."
 *   action={{ label: 'Add task', onPress: addTask }} onTour={startTour} />
 * <EmptyState kind="filtered" query="lathe" hint="Searched all 48 tasks." onClear={clearSearch} />
 * ```
 */
export const EmptyState = (props: EmptyStateProps) => {
  const { tokens } = useTheme()
  if (props.kind === 'filtered') {
    const { query, title, hint, onClear } = props
    return (
      <StateMessage
        glyph="search"
        color={tokens.accent}
        title={query ? `Nothing matches “${query}”` : (title ?? 'Nothing matches')}
        hint={hint}
      >
        <Button variant="outline" onPress={onClear}>{query ? 'Clear search' : 'Show all'}</Button>
      </StateMessage>
    )
  }
  const { glyph, title, hint, action, onTour } = props
  return (
    <StateMessage glyph={glyph} color={tokens.accent} title={title} hint={hint}>
      {action && <Button variant="accent" onPress={action.onPress}>{action.label}</Button>}
      {onTour && <LinkButton label="Take the tour" onPress={onTour} style={{ marginTop: action ? spacing.sp4 : -spacing.sp5 }} />}
    </StateMessage>
  )
}
