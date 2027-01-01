// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Button, ConfirmDialogProvider, Modal, useConfirm, type ConfirmOptions } from 'achery-ui'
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

/** A promise to settle from the test. */
const deferred = () => {
  let resolve = () => {}
  let reject = () => {}
  const promise = new Promise<void>((yes, no) => { resolve = yes; reject = () => no(new Error('503')) })
  return { promise, resolve, reject }
}
const button = (name: string) => screen.getByRole('button', { name })

describe('Modal that draws its own buttons', () => {
  const setup = (props: { dirty?: boolean; error?: string; onSubmit?: () => unknown } = {}) => {
    const onOpenChange = vi.fn()
    const onSubmit = vi.fn(props.onSubmit)
    const view = render(
      <Modal open onOpenChange={onOpenChange} title="New location" submitLabel="Add location" {...props} onSubmit={onSubmit}>
        <input aria-label="Name" />
      </Modal>,
    )
    return { onOpenChange, onSubmit, ...view }
  }

  it('starts in the first field', async () => {
    setup()
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Name' })))
  })

  it('closes from Cancel, and not from pressing outside', () => {
    const { onOpenChange } = setup()
    fireEvent.pointerDown(document.body)
    fireEvent.click(document.body)
    expect(onOpenChange).not.toHaveBeenCalled()
    fireEvent.click(button('Cancel'))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('asks before closing when something was typed', async () => {
    const { onOpenChange } = setup({ dirty: true })
    for (const close of [() => button('Cancel'), () => button('Close')]) {
      fireEvent.click(close())
      const question = await screen.findByRole('alertdialog', { name: 'Discard what you typed?' })
      expect(document.activeElement).toBe(button('Keep editing'))
      fireEvent.click(button('Keep editing'))
      await waitFor(() => expect(question.isConnected).toBe(false))
    }
    expect(onOpenChange).not.toHaveBeenCalled()
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Name' }), { key: 'Escape' })
    await screen.findByRole('alertdialog')
    fireEvent.click(button('Discard'))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('asks when it opens and closes by itself too', async () => {
    render(<Modal trigger={<button>New</button>} title="New location" dirty>Body</Modal>)
    fireEvent.click(button('New'))
    fireEvent.click(button('Close'))
    await screen.findByRole('alertdialog')
    fireEvent.click(button('Discard'))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(button('New')))
  })

  it('waits for the save, and can’t be closed or sent again meanwhile', async () => {
    const save = deferred()
    const { onOpenChange, onSubmit } = setup({ onSubmit: () => save.promise })
    fireEvent.click(button('Add location'))
    expect(button('Add location').getAttribute('aria-busy')).toBe('true')
    fireEvent.click(button('Add location'))
    fireEvent.submit(screen.getByRole('dialog').querySelector('form')!)
    fireEvent.click(button('Close'))
    fireEvent.keyDown(button('Add location'), { key: 'Escape' })
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onOpenChange).not.toHaveBeenCalled()
    await act(async () => save.resolve())
    expect(button('Add location').getAttribute('aria-busy')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('says so when the save fails, and goes back to the field', async () => {
    const save = deferred()
    setup({ onSubmit: () => save.promise })
    const name = screen.getByRole('textbox', { name: 'Name' })
    name.focus()
    fireEvent.submit(name.closest('form')!)
    expect(document.activeElement).toBe(screen.getByRole('dialog'))
    await act(async () => save.reject())
    expect(screen.getByRole('alert').textContent).toBe('Couldn’t save. What you typed is still here.')
    expect(document.activeElement).toBe(name)
  })

  it('shows the app’s own reason instead', () => {
    setup({ error: 'Couldn’t save. You’re offline.' })
    expect(screen.getByRole('alert').textContent).toBe('Couldn’t save. You’re offline.')
  })

  it('forgets a failure once it has closed', async () => {
    const { rerender } = setup()
    const at = (open: boolean) => (
      <Modal open={open} onOpenChange={() => {}} title="New location" submitLabel="Add location" onSubmit={() => Promise.reject(new Error('503'))}>Body</Modal>
    )
    rerender(at(true))
    fireEvent.click(button('Add location'))
    await screen.findByRole('alert')
    rerender(at(false))
    rerender(at(true))
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('focus after closing', () => {
  it('goes back to the opener when a field had autoFocus', async () => {
    const Opener = () => {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <Modal open={open} onOpenChange={setOpen} title="Find"><input aria-label="Find" autoFocus /></Modal>
        </>
      )
    }
    render(<Opener />)
    button('Open').focus()
    fireEvent.click(button('Open'))
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Find' }))
    fireEvent.click(button('Close'))
    await waitFor(() => expect(document.activeElement).toBe(button('Open')))
  })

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

  const ask = async (options: ConfirmOptions) => {
    const answer = vi.fn()
    const Ask = () => {
      const confirm = useConfirm()
      return <button onClick={() => void confirm(options).then(answer)}>Ask</button>
    }
    render(<ConfirmDialogProvider><Ask /></ConfirmDialogProvider>)
    button('Ask').focus()
    fireEvent.click(button('Ask'))
    return { answer, dialog: await screen.findByRole('alertdialog') }
  }

  it('starts on Cancel, with no close button, and Escape is a no', async () => {
    const { answer, dialog } = await ask({ title: 'Delete list?', message: ['All 4 items go.', 'This can’t be undone.'] })
    expect(document.activeElement).toBe(button('Cancel'))
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
    expect(Array.from(dialog.querySelectorAll('p'), (p) => p.textContent)).toEqual(['All 4 items go.', 'This can’t be undone.'])
    fireEvent.keyDown(button('Cancel'), { key: 'Escape' })
    await waitFor(() => expect(answer).toHaveBeenCalledExactlyOnceWith(false))
  })

  it('stays open until onConfirm has worked', async () => {
    const work = deferred()
    const onConfirm = vi.fn(() => work.promise)
    const { answer, dialog } = await ask({ title: 'Delete list?', message: 'It goes.', confirmLabel: 'Delete list', destructive: true, onConfirm })
    fireEvent.click(button('Delete list'))
    fireEvent.click(button('Delete list'))
    fireEvent.keyDown(button('Delete list'), { key: 'Escape' })
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(answer).not.toHaveBeenCalled()
    expect(dialog.isConnected).toBe(true)
    await act(async () => work.resolve())
    expect(answer).toHaveBeenCalledExactlyOnceWith(true)
    await waitFor(() => expect(dialog.isConnected).toBe(false))
  })

  it('says so when onConfirm fails, and tries again', async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error('503')).mockResolvedValueOnce(undefined)
    const { answer } = await ask({ title: 'Delete list?', message: 'It goes.', confirmLabel: 'Delete list', destructive: true, onConfirm })
    fireEvent.click(button('Delete list'))
    expect((await screen.findByRole('alert')).textContent).toBe('Couldn’t delete it. Nothing was deleted.')
    expect(answer).not.toHaveBeenCalled()
    fireEvent.click(button('Try again'))
    await waitFor(() => expect(answer).toHaveBeenCalledExactlyOnceWith(true))
  })

  it('has a third way out, with the one that keeps everything first', async () => {
    const onPress = vi.fn()
    const { answer, dialog } = await ask({
      title: 'Save your changes?', message: 'You changed the name.', confirmLabel: 'Save', cancelLabel: 'Keep editing',
      alternative: { label: 'Discard changes', onPress },
    })
    expect(Array.from(dialog.querySelectorAll('button'), (b) => b.textContent)).toEqual(['Save', 'Discard changes', 'Keep editing'])
    expect(document.activeElement).toBe(button('Keep editing'))
    fireEvent.click(button('Discard changes'))
    expect(onPress).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(answer).toHaveBeenCalledExactlyOnceWith(false))
  })
})
