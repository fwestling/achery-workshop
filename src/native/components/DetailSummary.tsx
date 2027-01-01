import { useRef, useState } from 'react'
import { Image, Modal, Pressable, StatusBar, Text, View, type ImageSourcePropType } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { palette, spacing, type AccentColor } from 'achery-ui/tokens'
import { focusScreenReader } from '../hooks/announce'
import { useReduceMotion } from '../hooks/useReduceMotion'
import { useTheme } from '../theme/ThemeContext'
import { Badge } from './Badge'
import { Glyph } from './Glyph'
import { LinkButton } from './LinkButton'

export interface DetailSummaryProps {
  /** Shown 128px tall, and full screen when pressed. Without one, or if it can't load, there is no gap for it. */
  image?: ImageSourcePropType
  /** What the picture shows, for screen readers. @default 'Picture', with the title if there is one */
  imageLabel?: string
  /** Only when the bar can't hold the name. The bar then names the kind of thing: "Item". */
  title?: string
  /** Always a badge, never only a colour. */
  status?: { label: string; hue?: AccentColor }
  /** Three at most, joined with " · ". Leave out any with nothing in them. */
  facts: string[]
  /** A sentence or two. Cut after four lines, with "Show more". */
  text?: string
}

const LINES = 4

/**
 * The top of a detail screen: what this is and how it stands, before anything else. It goes first in a pushed `Screen`,
 * straight on the page, and the first `Section` divides it from the rest. Its actions are in the screen's `more`.
 *
 * @example
 * ```tsx
 * <Screen variant="pushed" title="Christmas" more={actions} pinned={{ label: 'Add item', onPress: addItem }}>
 *   <DetailSummary status={{ label: 'Shared' }} facts={['24 December', '4 items']} text="Mostly for the shed. Second-hand is fine." />
 *   <Section title="Items" count={4}>…</Section>
 * </Screen>
 * ```
 */
export const DetailSummary = ({ image, imageLabel, title, status, facts, text }: DetailSummaryProps) => {
  const { tokens, font } = useTheme()
  return (
    <View style={{ paddingTop: spacing.sp6 }}>
      {image && <Picture key={sourceKey(image)} source={image} label={imageLabel ?? (title ? `Picture of ${title}` : 'Picture')} />}
      {title && (
        <Text accessibilityRole="header" style={{ marginBottom: 10, fontSize: 24, lineHeight: 29, color: tokens.fg, ...font('display', 'bold') }}>
          {title}
        </Text>
      )}
      {(status || facts.length > 0) && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {status && <Badge dot style={{ alignSelf: 'center' }} {...(status.hue && { hue: status.hue })}>{status.label}</Badge>}
          {facts.length > 0 && (
            <Text style={{ flex: 1, fontSize: 14, lineHeight: 20, color: tokens.fg2, fontVariant: ['tabular-nums'], ...font('body') }}>
              {facts.join(' · ')}
            </Text>
          )}
        </View>
      )}
      {text && <Description key={text} text={text} />}
    </View>
  )
}

/** A new picture starts again, in case the last one couldn't load. */
const sourceKey = (source: ImageSourcePropType) => (typeof source === 'number' ? source : JSON.stringify(source))

const Picture = ({ source, label }: { source: ImageSourcePropType; label: string }) => {
  const { tokens } = useTheme()
  const [missing, setMissing] = useState(false)
  const [open, setOpen] = useState(false)
  if (missing) return null
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="imagebutton"
        accessibilityLabel={label}
        accessibilityHint="Opens it full screen"
        style={({ pressed }) => ({ marginBottom: 14, opacity: pressed ? 0.8 : 1 })}
      >
        <Image
          source={source}
          onError={() => setMissing(true)}
          accessible={false}
          resizeMode="cover"
          style={{ width: '100%', height: 128, borderWidth: 1, borderColor: tokens.borderMute, backgroundColor: tokens.bgSunken }}
        />
      </Pressable>
      <FullScreenPicture source={source} label={label} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

const FullScreenPicture = ({ source, label, open, onClose }: {
  source: ImageSourcePropType
  label: string
  open: boolean
  onClose: () => void
}) => {
  const insets = useSafeAreaInsets()
  const reduceMotion = useReduceMotion()
  return (
    <Modal visible={open} animationType={reduceMotion ? 'none' : 'fade'} statusBarTranslucent onRequestClose={onClose}>
      <StatusBar barStyle="light-content" />
      {/* The same in both themes: a picture is judged against dark */}
      <View style={{ flex: 1, backgroundColor: palette.inkDeep, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close picture"
          style={{ alignSelf: 'flex-end', width: 44, height: 44, marginRight: spacing.sp2, alignItems: 'center', justifyContent: 'center' }}
        >
          <Glyph name="close" size={20} color={palette.paper} />
        </Pressable>
        <Image source={source} accessible accessibilityRole="image" accessibilityLabel={label} resizeMode="contain" style={{ flex: 1, width: '100%' }} />
      </View>
    </Modal>
  )
}

const Description = ({ text }: { text: string }) => {
  const { tokens, font } = useTheme()
  const textRef = useRef<Text>(null)
  const [all, setAll] = useState(false)
  const [shownHeight, setShownHeight] = useState(0)
  const [fullHeight, setFullHeight] = useState(0)
  const cut = !all && shownHeight > 0 && fullHeight > shownHeight + 1
  const style = { fontSize: 16, lineHeight: 24, color: tokens.fg, ...font('body') }
  return (
    <View style={{ marginTop: 10 }}>
      <Text
        ref={textRef}
        {...(!all && { numberOfLines: LINES })}
        onLayout={(e) => setShownHeight(e.nativeEvent.layout.height)}
        style={style}
      >
        {text}
      </Text>
      {!all && (
        // The whole text again, out of sight, to know whether any of it was cut
        <View
          aria-hidden
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ height: 0, overflow: 'hidden', pointerEvents: 'none' }}
        >
          <Text onLayout={(e) => setFullHeight(e.nativeEvent.layout.height)} style={[style, { flexShrink: 0 }]}>{text}</Text>
        </View>
      )}
      {cut && (
        <LinkButton
          label="Show more"
          onPress={() => {
            setAll(true)
            // The link is about to go
            focusScreenReader(textRef.current as unknown as View | null)
          }}
        />
      )}
    </View>
  )
}
