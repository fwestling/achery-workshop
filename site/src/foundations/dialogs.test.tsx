// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Button, ConfirmDialogProvider, Modal, useConfirm } from 'achery-ui'
import { useEffect, useState, type ReactNode } from 'react'

afterEach(cleanup)

describe('Modal', () => {
  it('is a dialog by default, and an alertdialog when asked', () => {
    const { rerender } = render(<Modal open onOpenChange={() => {}} title="Settings">Body</Modal>)
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeTruthy()
    rerender(<Modal open onOpenChange={() => {}} title="Settings" role="alertdialog">Body</Modal>)
    expect(screen.getByRole('alertdialog', { name: 'Settings' })).toBeTruthy()
  })

  it('fills the window at size full', () => {
    render(<Modal open onOpenChange={() => {}} title="Photo" size="full">Image</Modal>)
    expect(screen.getByRole('dialog', { name: 'Photo' }).className).toMatch(/size_full/)
  })
})

describe('Modal with onSubmit', () => {
  const setup = ({ disabled = false, footer }: { disabled?: boolean; footer?: ReactNode } = {}) => {
    const calls = { submit: 0, prevented: false, cancel: 0, outer: 0 }
    render(
      <form onSubmit={() => calls.outer++}>
        <Modal
          open
          onOpenChange={() => {}}
          title="New location"
          onSubmit={(event) => {
            calls.submit++
            calls.prevented = event.defaultPrevented
          }}
          footer={footer ?? (
            <>
              <Button type="button" onClick={() => calls.cancel++}>Cancel</Button>
              <Button type="submit" disabled={disabled}>Add location</Button>
            </>
          )}
        >
          <input aria-label="Name" />
          <textarea aria-label="Notes" />
        </Modal>
      </form>,
    )
    return calls
  }

  it('submits from its action, without reloading the page or submitting a form around it', () => {
    const calls = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Add location' }))
    expect(calls).toEqual({ submit: 1, prevented: true, cancel: 0, outer: 0 })
  })

  it('does not submit from Cancel or the close button', () => {
    const calls = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(calls.submit).toBe(0)
    expect(calls.cancel).toBe(1)
  })

  it('submits from a text area on Ctrl Enter and ⌘ Enter, not on Enter', () => {
    const calls = setup()
    const notes = screen.getByRole('textbox', { name: 'Notes' })
    fireEvent.keyDown(notes, { key: 'Enter' })
    expect(calls.submit).toBe(0)
    fireEvent.keyDown(notes, { key: 'Enter', ctrlKey: true })
    fireEvent.keyDown(notes, { key: 'Enter', metaKey: true })
    expect(calls.submit).toBe(2)
  })

  it('leaves Ctrl Enter alone while the action is disabled', () => {
    const calls = setup({ disabled: true })
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Notes' }), { key: 'Enter', ctrlKey: true })
    expect(calls.submit).toBe(0)
  })

  it('has no form without onSubmit', () => {
    render(<Modal open onOpenChange={() => {}} title="Settings">Body</Modal>)
    expect(screen.getByRole('dialog').querySelector('form')).toBeNull()
  })
})

describe('focus after closing', () => {
  it('goes back to what opened a controlled Modal (one with no trigger)', async () => {
    const Opener = () => {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          {/* Unmounted on close, as apps often do */}
          {open && <Modal open onOpenChange={setOpen} title="Viewer">Body</Modal>}
        </>
      )
    }
    render(<Opener />)
    const button = screen.getByRole('button', { name: 'Open' })
    button.focus()
    fireEvent.click(button)
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Viewer' }).contains(document.activeElement)).toBe(true))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(document.activeElement).toBe(button))
  })

  it('goes back to what asked useConfirm', async () => {
    const Ask = () => {
      const confirm = useConfirm()
      return <button onClick={() => void confirm({ title: 'Sign out?', message: 'Your photos stay.' })}>Sign out</button>
    }
    render(<ConfirmDialogProvider><Ask /></ConfirmDialogProvider>)
    const button = screen.getByRole('button', { name: 'Sign out' })
    button.focus()
    fireEvent.click(button)
    const dialog = await screen.findByRole('alertdialog', { name: 'Sign out?' })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(dialog.isConnected).toBe(false))
    await waitFor(() => expect(document.activeElement).toBe(button))
  })
})

describe('useConfirm', () => {
  it('asks in an alertdialog described by its message', async () => {
    const Ask = () => {
      const confirm = useConfirm()
      useEffect(() => {
        void confirm({ title: 'Delete 3 photos?', message: 'This can’t be undone.', destructive: true })
      }, [confirm])
      return null
    }
    await act(async () => {
      render(<ConfirmDialogProvider><Ask /></ConfirmDialogProvider>)
    })
    const dialog = screen.getByRole('alertdialog', { name: 'Delete 3 photos?' })
    const describedBy = dialog.getAttribute('aria-describedby')
    expect(describedBy && document.getElementById(describedBy)?.textContent).toBe('This can’t be undone.')
  })
})
