import * as styles from './WarnNote.css'

/** Props for the {@link WarnNote} component. */
export interface WarnNoteProps {
  /** What will happen, in one sentence: "Anyone with the link can see this list and claim items." */
  children: string
  className?: string
}

/**
 * A caution in running text, directly under the control it is about: a consequence of something the person chose or
 * is about to choose. One per section. For something going wrong now, use `StatusBanner`.
 *
 * @example
 * ```tsx
 * <ListRow title="Anyone with the link" control={<Toggle … />} />
 * <WarnNote>Anyone with the link can see this list and claim items.</WarnNote>
 * ```
 */
export function WarnNote({ children, className }: WarnNoteProps) {
  return (
    <p className={[styles.root, className].filter(Boolean).join(' ')}>
      <span className={styles.marker} aria-hidden="true" />
      {children}
    </p>
  )
}
