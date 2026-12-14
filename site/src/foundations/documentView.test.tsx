// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { EntityPill, SidePanel, Toolbar, Tree, TreeRow } from 'achery-ui'
import { useState } from 'react'

// The document-view components from the design system's December pass: SidePanel, Toolbar, Tree and the
// EntityPill mention.

afterEach(cleanup)

describe('SidePanel', () => {
  it('is a complementary landmark named by its title, with a close button named after it', () => {
    render(<SidePanel title="History" onClose={() => {}}>Body</SidePanel>)
    expect(screen.getByRole('complementary', { name: 'History' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Close History' })).toBeTruthy()
  })

  it('closes on Escape and gives focus back to what opened it', () => {
    const Page = () => {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>History</button>
          {open && (
            <SidePanel title="History" onClose={() => setOpen(false)}>
              <button>Inside</button>
            </SidePanel>
          )}
        </>
      )
    }
    render(<Page />)
    const opener = screen.getByRole('button', { name: 'History' })
    opener.focus()
    fireEvent.click(opener)
    screen.getByRole('button', { name: 'Inside' }).focus()
    fireEvent.keyDown(screen.getByRole('button', { name: 'Inside' }), { key: 'Escape' })
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('has no close button when it can’t be closed', () => {
    render(<SidePanel title="Outline">Body</SidePanel>)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('Toolbar', () => {
  const panels = [
    { id: 'reference', label: 'Reference' },
    { id: 'history', label: 'History' },
  ]

  it('toggles a panel, and pressing the open panel closes it', () => {
    const onPanelChange = vi.fn()
    const { rerender } = render(<Toolbar panels={panels} openPanel={null} onPanelChange={onPanelChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'History' }))
    expect(onPanelChange).toHaveBeenLastCalledWith('history')

    rerender(<Toolbar panels={panels} openPanel="history" onPanelChange={onPanelChange} />)
    const open = screen.getByRole('button', { name: 'History' })
    expect(open.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(open)
    expect(onPanelChange).toHaveBeenLastCalledWith(null)
  })

  it('at 540px folds the earlier steps into "…" and the closed panels into "More", keeping the current page and the open panel', async () => {
    // jsdom has no layout: report the toolbar as 540px wide, as at 1100px with a sidebar and a panel open
    class NarrowObserver {
      constructor(private cb: ResizeObserverCallback) {}
      observe() {
        this.cb([{ contentRect: { width: 540 } } as ResizeObserverEntry], this as unknown as ResizeObserver)
      }
      disconnect() {}
      unobserve() {}
    }
    vi.stubGlobal('ResizeObserver', NarrowObserver)
    try {
      render(
        <Toolbar
          breadcrumb={[{ label: 'Atlas', onClick: () => {} }, { label: 'Hydrology', onClick: () => {} }, { label: 'Seasonal flooding' }]}
          panels={panels}
          openPanel="reference"
          onPanelChange={() => {}}
        />,
      )
      expect(screen.getByText('Seasonal flooding').getAttribute('aria-current')).toBe('page')
      expect(screen.getByRole('button', { name: 'Earlier pages' })).toBeTruthy()
      expect(screen.queryByRole('button', { name: 'Atlas' })).toBeNull()
      expect(screen.getByRole('button', { name: 'Reference' })).toBeTruthy()
      expect(screen.queryByRole('button', { name: 'History' })).toBeNull()
      expect(screen.getByRole('button', { name: /More/ })).toBeTruthy()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('marks the last breadcrumb step as the current page', () => {
    render(<Toolbar breadcrumb={[{ label: 'Atlas', href: '/a' }, { label: 'Rivers' }]} />)
    expect(screen.getByRole('link', { name: 'Atlas' })).toBeTruthy()
    expect(screen.getByText('Rivers').getAttribute('aria-current')).toBe('page')
  })
})

describe('Tree', () => {
  const Pages = ({ onSelect = () => {} }: { onSelect?: (id: string) => void }) => {
    const [open, setOpen] = useState(false)
    return (
      <Tree aria-label="Pages">
        <TreeRow
          label="Rivers"
          depth={0}
          expanded={open}
          onExpandedChange={setOpen}
          selected
          onSelect={() => onSelect('rivers')}
          action={{ glyph: 'plus', label: 'Add page inside Rivers', onClick: () => {} }}
          menu={[{ id: 'delete', label: 'Delete', danger: true, onSelect: () => {} }]}
        >
          <TreeRow label="Kell" depth={1} onSelect={() => onSelect('kell')} />
        </TreeRow>
        <TreeRow label="Glossary" depth={0} onSelect={() => onSelect('glossary')} />
      </Tree>
    )
  }

  it('is an ARIA tree whose selected row is the one tab stop', () => {
    render(<Pages />)
    expect(screen.getByRole('tree', { name: 'Pages' })).toBeTruthy()
    const rivers = screen.getByRole('treeitem', { name: 'Rivers' })
    expect(rivers.getAttribute('aria-selected')).toBe('true')
    expect(rivers.getAttribute('aria-expanded')).toBe('false')
    expect(rivers.tabIndex).toBe(0)
    expect(screen.getByRole('treeitem', { name: 'Glossary' }).tabIndex).toBe(-1)
  })

  it('keeps Delete out of the row: one inline action and a named "More actions" menu', () => {
    render(<Pages />)
    expect(screen.getByRole('button', { name: 'Add page inside Rivers' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'More actions for Rivers' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /delete/i })).toBeNull()
  })

  it('expands with ArrowRight, moves with ArrowDown and opens with Enter', () => {
    const onSelect = vi.fn()
    render(<Pages onSelect={onSelect} />)
    const rivers = screen.getByRole('treeitem', { name: 'Rivers' })
    rivers.focus()
    fireEvent.keyDown(rivers, { key: 'ArrowRight' })
    expect(rivers.getAttribute('aria-expanded')).toBe('true')
    fireEvent.keyDown(rivers, { key: 'ArrowDown' })
    const kell = screen.getByRole('treeitem', { name: 'Kell' })
    expect(document.activeElement).toBe(kell)
    fireEvent.keyDown(kell, { key: 'Enter' })
    expect(onSelect).toHaveBeenLastCalledWith('kell')
    fireEvent.keyDown(kell, { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(rivers)
  })
})

describe('EntityPill mention', () => {
  it('keeps its label in the page text colour and marks a missing target', () => {
    render(
      <p>
        <EntityPill variant="mention" label="Kell" href="/p/kell" />
        <EntityPill variant="mention" label="Harrow Fell" href="/new" missing />
      </p>,
    )
    expect(screen.getByRole('link', { name: 'Kell' }).className).toMatch(/mention/)
    expect(screen.getByRole('link', { name: 'Harrow Fell' }).className).toMatch(/mentionMissing/)
  })
})
