import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  ColourInput, Combobox, DatePicker, Field, GlyphPicker, Input, SearchInput, SegmentedControl, Select, SingleCombobox, TagInput, Textarea,
} from 'achery-ui'

/** The `for` of the field's label and the `id` of the first control, from rendered HTML. */
const association = (html: string) => {
  const labelFor = /<label[^>]*\bfor="([^"]+)"/.exec(html)?.[1]
  const controlId = /<(?:input|select|textarea)[^>]*\bid="([^"]+)"/.exec(html)?.[1]
  return { labelFor, controlId }
}

describe('Field labels name their control', () => {
  it('points the label at a control that has no id of its own', () => {
    for (const control of [<Input />, <Select><option>a</option></Select>, <Textarea />]) {
      const { labelFor, controlId } = association(renderToStaticMarkup(<Field label="Name">{control}</Field>))
      expect(labelFor).toBeDefined()
      expect(controlId).toBe(labelFor)
    }
  })

  it('points the label at a control’s own explicit id', () => {
    // Regression: the control kept its explicit id (as documented) but the label
    // still pointed at the generated one, leaving the control unnamed.
    const { labelFor, controlId } = association(renderToStaticMarkup(<Field label="Root"><Input id="add-root-field" /></Field>))
    expect(controlId).toBe('add-root-field')
    expect(labelFor).toBe('add-root-field')
  })

  it('describes the control with the hint, under an explicit id too', () => {
    const html = renderToStaticMarkup(<Field label="Root" hint="Leave blank for a draft"><Input id="add-root-field" /></Field>)
    const describedBy = /<input[^>]*\baria-describedby="([^"]+)"/.exec(html)?.[1]
    expect(describedBy).toBeDefined()
    expect(html).toContain(`id="${describedBy}"`)
  })
})

describe('Field and the other controls', () => {
  const nothing = () => {}
  const controls = {
    DatePicker: <DatePicker />,
    Combobox: <Combobox value={[]} onChange={nothing} />,
    SingleCombobox: <SingleCombobox value={null} onChange={nothing} />,
    ColourInput: <ColourInput />,
    GlyphPicker: <GlyphPicker />,
    SearchInput: <SearchInput />,
  }

  it.each(Object.entries(controls))('%s takes the label, hint and error', (_, control) => {
    const html = renderToStaticMarkup(<Field label="Name" hint="Optional" error="Fix this.">{control}</Field>)
    const id = /<label[^>]*\bfor="([^"]+)"/.exec(html)![1]!
    const tag = new RegExp(`<(?:input|button)[^>]*\\bid="${id}"[^>]*>`).exec(html)?.[0]
    expect(tag).toBeDefined()
    expect(/aria-describedby="([^"]+)"/.exec(tag!)?.[1]?.split(' ')).toHaveLength(2)
    // No id twice, and everything that names or describes something is there
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
    expect(new Set(ids).size).toBe(ids.length)
    for (const [, refs] of html.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)) {
      for (const ref of refs!.split(' ')) expect(ids).toContain(ref)
    }
  })

  it('gives them the danger border, unless the control says otherwise', () => {
    const marked = (html: string) => /data-error="true"|textWrapperError/.test(html)
    for (const name of ['DatePicker', 'Combobox', 'SingleCombobox', 'ColourInput', 'GlyphPicker'] as const) {
      expect(marked(renderToStaticMarkup(<Field error="Fix this.">{controls[name]}</Field>)), name).toBe(true)
      expect(marked(renderToStaticMarkup(<Field>{controls[name]}</Field>)), name).toBe(false)
    }
    expect(marked(renderToStaticMarkup(<Field error="Fix this."><DatePicker error={false} /></Field>))).toBe(false)
  })

  it('names a group of segments that has no label of its own', () => {
    const segments = (label?: string) => renderToStaticMarkup(
      <Field label="Play"><SegmentedControl {...(label && { label })} options={[{ value: 'a', label: 'Once' }]} value="a" onChange={nothing} /></Field>,
    )
    const labelId = /<label id="([^"]+)"/.exec(segments())![1]
    expect(segments()).toContain(`aria-labelledby="${labelId}"`)
    expect(segments('Plays')).not.toContain('aria-labelledby')
  })
})

describe('Field errors', () => {
  it('keeps the hint, below the error, and describes the control with both', () => {
    const html = renderToStaticMarkup(<Field label="Name" error="Enter a name." hint="As on the jar"><Input /></Field>)
    expect(html.indexOf('Enter a name.')).toBeLessThan(html.indexOf('As on the jar'))
    const ids = /<input[^>]*\baria-describedby="([^"]+)"/.exec(html)?.[1]?.split(' ') ?? []
    expect(ids.map((id) => new RegExp(`id="${id}"[^>]*>([^<]*)`).exec(html)?.[1])).toEqual(['Enter a name.', 'As on the jar'])
  })

  it('gives the control its error border, unless the control says otherwise', () => {
    const className = (html: string) => /<(?:input|select|textarea)[^>]*\bclass="([^"]+)"/.exec(html)![1]
    for (const [inherited, own] of [
      [<Input />, <Input error />],
      [<Textarea />, <Textarea error />],
      [<Select>{null}</Select>, <Select error>{null}</Select>],
    ]) {
      expect(className(renderToStaticMarkup(<Field error="Fix this.">{inherited}</Field>))).toBe(className(renderToStaticMarkup(own!)))
    }
    expect(className(renderToStaticMarkup(<Field error="Fix this."><Input error={false} /></Field>))).toBe(className(renderToStaticMarkup(<Input />)))
    const tags = (error?: string) => renderToStaticMarkup(<Field {...(error ? { error } : {})}><TagInput value={[]} onChange={() => {}} /></Field>)
    expect(tags('Add a tag.')).toContain('fieldError')
    expect(tags()).not.toContain('fieldError')
  })
})
