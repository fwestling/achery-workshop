import { Glyph } from '../glyphs/Glyph'
import type { GlyphName } from '../glyphs/index'
import { Button, buttonClassName, type ButtonStyleOptions } from '../components/Button/Button'
import { useLinkComponent, type LinkComponent } from './link'

/** What pressing something does. With an `href` it's a link, for anything that opens a page. */
export type ActionTarget = { onPress: () => void; href?: undefined } | { href: string; onPress?: undefined }

/** A button for an action, or a link that looks the same when it opens a page. */
export const ActionButton = ({ action, variant, renderLink, className }: {
  action: { label: string; glyph?: GlyphName } & ActionTarget
  variant: NonNullable<ButtonStyleOptions['variant']>
  renderLink?: LinkComponent | undefined
  className?: string | undefined
}) => {
  const Link = useLinkComponent(renderLink)
  if (action.href !== undefined) {
    return (
      <Link href={action.href} className={[buttonClassName({ variant }), className].filter(Boolean).join(' ')}>
        {action.glyph && <Glyph name={action.glyph} size={16} aria-hidden="true" />}
        {action.label}
      </Link>
    )
  }
  return (
    <Button type="button" variant={variant} {...(className && { className })} {...(action.glyph && { glyph: action.glyph })} onClick={action.onPress}>
      {action.label}
    </Button>
  )
}
