import type { GlyphName } from '../../types/components'
import { ActionButton, type ActionTarget } from '../../internal/ActionButton'
import type { LinkComponent } from '../../internal/link'
import { textButton } from '../../internal/parts.css'
import { StateMessage } from '../../internal/StateMessage'
import { Button } from '../Button/Button'
import * as styles from './EmptyState.css'

/** Props for the {@link EmptyState} component. */
export type EmptyStateProps = { className?: string } & (
  | {
      /** Nothing yet. Hide the page's own action, the filters and the search, so the button is the one thing to press. */
      kind: 'firstRun'
      /** The app's own marginalia glyph. */
      glyph: GlyphName
      /** "No locations yet" */
      title: string
      /** What happens after adding one. */
      hint: string
      /** With an `href` it's a link, for a form that is a page. */
      action?: { label: string } & ActionTarget
      /** A router's link for the `action`. Inside `AppShell` it's the shell's. */
      renderLink?: LinkComponent
      /** Adds a "Take the tour" link. */
      onTour?: () => void
    }
  | {
      /** Nothing matches a search or filter. The controls stay. */
      kind: 'filtered'
      /** What was searched for: "Nothing matches “madder”". */
      query?: string
      /** For a filter with no query: "No stopped recipes". */
      title?: string
      /** What was searched: "Searched all 31 recipes." */
      hint: string
      /** Clears the search, or shows everything when there is no `query`. */
      onClear: () => void
    }
)

/**
 * What a list shows when it has no rows, in two kinds that mustn't be confused: nothing yet, and nothing matches. A
 * failed load is neither: use `ErrorState`, and never show `firstRun` before the first load is done.
 *
 * In a `Table`, `filtered` is its `emptyState`, under the header. `firstRun` goes in place of the whole table.
 *
 * @example
 * ```tsx
 * <EmptyState kind="firstRun" glyph="map" title="No locations yet" hint="Add one and it shows up here."
 *   action={{ label: 'New location', onPress: add }} />
 * <EmptyState kind="filtered" query="madder" hint="Searched all 31 recipes." onClear={clearSearch} />
 * ```
 */
export function EmptyState(props: EmptyStateProps) {
  if (props.kind === 'filtered') {
    const { query, title, hint, onClear, className } = props
    return (
      <StateMessage
        glyph="search"
        tone="accent"
        title={query ? `Nothing matches “${query}”` : (title ?? 'Nothing matches')}
        hint={hint}
        className={className}
      >
        <Button type="button" variant="outline" onClick={onClear}>{query ? 'Clear search' : 'Show all'}</Button>
      </StateMessage>
    )
  }
  const { glyph, title, hint, action, renderLink, onTour, className } = props
  return (
    <StateMessage glyph={glyph} tone="accent" title={title} hint={hint} className={className}>
      {action && <ActionButton action={action} variant="accent" renderLink={renderLink} />}
      {onTour && <button type="button" className={`${textButton} ${styles.tour}`} onClick={onTour}>Take the tour</button>}
    </StateMessage>
  )
}
