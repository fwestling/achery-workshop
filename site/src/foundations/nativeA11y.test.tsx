import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Button, Field, Input, ScreenNav, TagInput, Textarea } from 'achery-ui/native'

/** An element's opening tag, from rendered HTML (react-native-web maps accessibility props to aria-*). */
const tag = (html: string, pattern: RegExp) => pattern.exec(html)?.[0] ?? ''
const inputTag = (html: string) => tag(html, /<(?:input|textarea)[^>]*>/)

describe('Field (native) names its control', () => {
  it('names Input, Textarea and TagInput after its label', () => {
    for (const control of [<Input />, <Textarea />, <TagInput value={[]} onChange={() => {}} placeholder="Add a tag" />]) {
      expect(inputTag(renderToStaticMarkup(<Field label="Name">{control}</Field>))).toContain('aria-label="Name"')
    }
  })

  it('lets a control’s own label win', () => {
    const html = renderToStaticMarkup(<Field label="Name"><Input accessibilityLabel="Collection name" /></Field>)
    expect(inputTag(html)).toContain('aria-label="Collection name"')
  })

  it('leaves a control outside a Field as it was', () => {
    expect(inputTag(renderToStaticMarkup(<Input />))).not.toContain('aria-label')
    expect(inputTag(renderToStaticMarkup(<TagInput value={[]} onChange={() => {}} placeholder="Add a tag" />))).toContain('aria-label="Add a tag"')
  })
})

describe('Field (native) errors', () => {
  it('keeps the hint, below the error', () => {
    const html = renderToStaticMarkup(<Field label="Name" error="Enter a name." hint="As on the jar"><Input /></Field>)
    expect(html.indexOf('Enter a name.')).toBeGreaterThan(-1)
    expect(html.indexOf('Enter a name.')).toBeLessThan(html.indexOf('As on the jar'))
  })

  it('gives the control its error border, unless the control says otherwise', () => {
    const styleOf = (control: React.ReactElement) => /style="([^"]+)"/.exec(inputTag(renderToStaticMarkup(control)))![1]
    const plain = styleOf(<Input />)
    expect(styleOf(<Input error />)).toContain('border-top-width:2px')
    expect(plain).not.toContain('border-top-width:2px')
    expect(styleOf(<Field error="Fix this."><Input /></Field>)).toBe(styleOf(<Input error />))
    expect(styleOf(<Field error="Fix this."><Textarea /></Field>)).toBe(styleOf(<Textarea error />))
    expect(styleOf(<Field error="Fix this."><Input error={false} /></Field>)).toBe(plain)
  })
})

describe('ScreenNav (native)', () => {
  it('gives a symbol action a spoken name', () => {
    const html = renderToStaticMarkup(
      <ScreenNav title="Photo" onBack={() => {}} onAction={() => {}} actionLabel="⋯" actionAccessibilityLabel="More actions" />,
    )
    expect(html).toContain('aria-label="More actions"')
  })
})

describe('Button (native)', () => {
  it('announces extra state, with disabled still following the prop', () => {
    const html = renderToStaticMarkup(<Button accessibilityState={{ selected: true }} disabled>Verdigris</Button>)
    const button = tag(html, /<[^>]*role="button"[^>]*>/)
    expect(button).toContain('aria-selected="true"')
    expect(button).toContain('aria-disabled="true"')
  })
})
