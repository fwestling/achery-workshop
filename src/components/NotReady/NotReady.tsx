import type { ActionTarget } from '../../internal/ActionButton'
import type { LinkComponent } from '../../internal/link'
import { ErrorState } from '../ErrorState/ErrorState'
import { PageHeader } from '../PageHeader/PageHeader'
import { Skeleton } from '../Skeleton/Skeleton'
import * as styles from './NotReady.css'

interface Waiting {
  /** What is loading, as in "Couldn’t load your lists": "your lists". */
  what: string
  /** It couldn't be loaded. Until then it's taken to be loading. */
  failed?: boolean
  /** The technical text, for support. It opens in a dialog, never in the message. */
  detail?: string
  /** Loads it again. */
  onRetry: () => Promise<unknown>
  className?: string
}

/** Props for the {@link NotReady} component. */
export type NotReadyProps = Waiting & (
  | {
      section?: false
      /** The page's title, when it's known before what's on the page is. */
      title?: string
      /**
       * Why it failed: `server` when nothing answered or the answer was a 5xx. Left out, it only says that something went
       * wrong. A browser that is offline says so by itself.
       */
      reason?: 'offline' | 'server'
      /** For a page about one thing. Give it once you know that the thing was deleted or isn't shared, such as on a 404. */
      gone?: { title: string; hint: string; back: { label: string } & ActionTarget } | undefined
      /** A router's link for `gone`'s `back`. Inside `AppShell` it's the shell's. */
      renderLink?: LinkComponent
    }
  | {
      /** One `Section` of a page whose rest has loaded. */
      section: true
      title?: never
      reason?: never
      gone?: never
      renderLink?: never
    }
)

const HINTS = {
  offline: 'You’re offline. Nothing was changed.',
  server: 'The server isn’t answering. Nothing was changed.',
  other: 'Something went wrong. Nothing was changed.',
}

const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false

/**
 * What a page shows while it has nothing to show: its shape as it loads, why it couldn't be loaded, or that the thing it's
 * about has gone. Return it in place of the page until the data is there. A `Table` has its own `loading` and `error`.
 *
 * With `section`, it's the same for one `Section` of a page whose rest has loaded.
 *
 * @example
 * ```tsx
 * if (!query.data) return <NotReady title="My lists" what="your lists" failed={query.isError} onRetry={query.refetch} />
 *
 * <Section title="Comments">
 *   {comments ?? <NotReady section what="the comments" failed={failed} onRetry={reload} />}
 * </Section>
 * ```
 */
export function NotReady({ what, failed = false, detail, onRetry, className, ...rest }: NotReadyProps) {
  // Offline, a request would only wait. ErrorState tries again by itself when the connection is back.
  const retry = () => (offline() ? Promise.resolve() : onRetry())
  const technical = detail ? { detail } : {}
  const own = className ? { className } : {}

  if (rest.section) {
    return failed ? (
      <ErrorState kind="section" title={`Couldn’t load ${what}.`} {...technical} {...own} onRetry={retry} />
    ) : (
      <div role="status" aria-label="Loading" className={[styles.section, className].filter(Boolean).join(' ')}>
        <Skeleton lines={3} width={['90%', '75%', '60%']} />
      </div>
    )
  }

  const { title, reason, gone, renderLink } = rest
  return (
    <>
      {title && <PageHeader title={title} />}
      {gone ? (
        <ErrorState kind="gone" {...gone} {...own} {...(renderLink && { renderLink })} />
      ) : failed ? (
        <ErrorState
          kind="failed"
          title={`Couldn’t load ${what}`}
          hint={HINTS[offline() ? 'offline' : reason ?? 'other']}
          {...technical}
          {...own}
          onRetry={retry}
        />
      ) : (
        <div role="status" aria-label="Loading" className={[styles.page, title && styles.underTitle, className].filter(Boolean).join(' ')}>
          {!title && <Skeleton width="40%" className={styles.heading} />}
          <Skeleton lines={6} width={['100%', '82%', '94%', '70%', '88%', '60%']} className={styles.line} />
        </div>
      )}
    </>
  )
}
