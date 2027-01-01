import { useContext, useEffect, useRef, useState } from 'react'
import { Text, TextInput, View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { announce } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { Button } from './Button'
import { useScreenSettings } from './ScreenProvider'
import { ScreenRowsContext } from './shownRow'

export interface QuickAddProps {
  /** What it does, which is also its name to screen readers: "Add to the list". */
  placeholder: string
  /**
   * Adds it, and says which row it is. `to` is the group it went in, which screen readers hear. Resolve `existing`,
   * the id of the row, when it's already there and nothing was added.
   */
  onAdd: (text: string) => Promise<{ id: string; to?: string } | { existing: string }>
  /** What to say when `onAdd` rejects, or a function of its error. @default "Couldn’t add it.", and why if offline */
  failedMessage?: string | ((error: unknown) => string)
  testID?: string
}

/**
 * One field at the top of a list, for adding things that only need a name, often several in a row. Put it in a
 * `Screen`'s `top`, so it stays there while the list scrolls, and give each `ListRow` its `id`: the new one is then
 * scrolled to and lit for two seconds.
 *
 * After adding, the field empties and the keyboard stays up for the next one. If it fails, what was typed stays.
 *
 * @example
 * ```tsx
 * <Screen variant="tab" title="Shopping list" body="list" top={<QuickAdd placeholder="Add to the list" onAdd={addItem} />}>
 *   <FlatList data={items} renderItem={({ item }) => <ListRow id={item.id} title={item.name} … />} />
 * </Screen>
 * ```
 */
export const QuickAdd = ({ placeholder, onAdd, failedMessage, testID }: QuickAddProps) => {
  const { tokens, accent, font } = useTheme()
  const { online } = useScreenSettings()
  const { show, setAdding } = useContext(ScreenRowsContext)
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ says: string; failed: boolean }>()
  const inputRef = useRef<TextInput>(null)
  useEffect(() => () => setAdding(false), [setAdding])

  const name = text.trim()

  const say = (says: string, failed: boolean) => {
    setNote({ says, failed })
    announce(says)
  }

  const add = async () => {
    if (!name || busy) return
    setBusy(true)
    setNote(undefined)
    try {
      const result = await onAdd(name)
      if ('existing' in result) {
        say(`${name} is already on the list.`, false)
        show(result.existing)
      } else {
        setText('')
        announce(result.to ? `${name} added to ${result.to}` : `${name} added`)
        show(result.id)
      }
    } catch (error) {
      say(
        typeof failedMessage === 'function'
          ? failedMessage(error)
          : (failedMessage ?? (online === false ? 'Couldn’t add it. You’re offline.' : 'Couldn’t add it.')),
        true,
      )
    } finally {
      setBusy(false)
      // Pressing Add may have taken the focus
      inputRef.current?.focus()
    }
  }

  const failed = note?.failed ?? false
  // With a rust accent, a focused field would look like one with an error
  const focusColor = accent === 'rust' ? tokens.fg : tokens.accent
  const edge = failed || focused ? 2 : 1

  return (
    <View testID={testID}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'stretch',
          minHeight: 44,
          backgroundColor: tokens.surface,
          borderWidth: edge,
          borderColor: failed ? tokens.danger : focused ? focusColor : tokens.border,
        }}
      >
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={(next) => {
            // What's typed while it's being added would be lost when the field empties
            if (busy) return
            setText(next)
            setNote(undefined)
          }}
          placeholder={placeholder}
          placeholderTextColor={tokens.fg3}
          accessibilityLabel={placeholder}
          accessibilityHint={note?.says}
          onFocus={() => { setFocused(true); setAdding(true) }}
          onBlur={() => { setFocused(false); setAdding(false) }}
          onSubmitEditing={() => void add()}
          // Keeps the keyboard up. react-native-web only reads the older one
          submitBehavior="submit"
          blurOnSubmit={false}
          returnKeyType="done"
          returnKeyLabel="Add"
          style={{
            flex: 1,
            minWidth: 0,
            paddingVertical: 0,
            // The thicker edge is taken from the padding, so the text doesn't move
            paddingHorizontal: spacing.sp5 - (edge - 1),
            color: tokens.fg,
            fontSize: 16,
            ...font('body'),
          }}
        />
        {name !== '' && (
          <Button variant="primary" onPress={() => void add()} busy={busy} style={{ minHeight: 44 - edge * 2, borderWidth: 0 }}>Add</Button>
        )}
      </View>
      {note && (
        <Text style={{ marginTop: spacing.sp2, fontSize: 14, color: failed ? tokens.danger : tokens.fg2, ...font('body', failed ? 'medium' : 'regular') }}>
          {note.says}
        </Text>
      )}
    </View>
  )
}
