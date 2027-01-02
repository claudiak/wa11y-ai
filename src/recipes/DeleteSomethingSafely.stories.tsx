import { useEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Alert } from '../components/Alert/Alert'
import { Button } from '../components/Button/Button'
import { Dialog } from '../components/Dialog/Dialog'
import { IconButton } from '../components/IconButton/IconButton'

const allFiles = ['Budget 2026', 'Holiday plans', 'Team photos']

function DeleteFileExample() {
  const [files, setFiles] = useState(allFiles)
  const [asking, setAsking] = useState<string>()
  const [deleted, setDeleted] = useState<string>()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement | null>())
  // The file to focus after the list changes. "" is the name of the list.
  const nextFocus = useRef<string>(undefined)

  // The pressed button is gone, so focus goes to a place that makes sense.
  useEffect(() => {
    if (nextFocus.current === undefined) return
    const target = buttons.current.get(nextFocus.current) ?? headingRef.current
    nextFocus.current = undefined
    target?.focus()
  }, [files])

  function deleteFile(name: string) {
    const index = files.indexOf(name)
    const left = files.filter((file) => file !== name)
    nextFocus.current = left[Math.min(index, left.length - 1)] ?? ''
    setFiles(left)
    setAsking(undefined)
    setDeleted(name)
  }

  function undo(name: string) {
    nextFocus.current = name
    setFiles(allFiles.filter((file) => file === name || files.includes(file)))
    setDeleted(undefined)
  }

  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 526 }}>
      <Alert
        open={Boolean(deleted)}
        status="success"
        title={`${deleted} was deleted`}
        description="You can bring it back until January 28, 2027."
        action={<Button type="secondary" onClick={() => undo(deleted!)}>Undo</Button>}
        onClose={() => setDeleted(undefined)}
      />
      <section style={{ display: 'grid', gap: 8 }}>
        <h2 ref={headingRef} tabIndex={-1} className="wa11y-h3" style={{ width: 'fit-content' }}>
          Your files
        </h2>
        {files.length === 0 && <p style={{ margin: 0 }}>You have no files. Files you add will appear here.</p>}
        <ul role="list" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {files.map((name) => (
            <li
              key={name}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                paddingBlock: 8,
                borderBlockEnd: '1px solid var(--wa11y-border-subtle)',
              }}
            >
              <span>{name}</span>
              <IconButton
                ref={(button) => {
                  buttons.current.set(name, button)
                }}
                icon="delete"
                type="ghost"
                aria-label={`Delete ${name}`}
                onClick={() => setAsking(name)}
              />
            </li>
          ))}
        </ul>
      </section>
      <Dialog
        role="alertdialog"
        open={Boolean(asking)}
        title={`Delete ${asking}?`}
        description="The file will be removed for everyone in your team. You can undo this for 30 days."
        onClose={() => setAsking(undefined)}
        secondaryButton={
          <Button status="action" type="secondary" onClick={() => setAsking(undefined)}>Keep file</Button>
        }
        primaryButton={
          <Button status="destructive" onClick={() => deleteFile(asking!)}>Delete file</Button>
        }
      />
    </div>
  )
}

function DeleteAccountExample() {
  const [asking, setAsking] = useState(false)
  const keep = () => setAsking(false)
  return (
    <>
      <Button status="destructive" type="secondary" onClick={() => setAsking(true)}>Delete account</Button>
      <Dialog
        role="alertdialog"
        open={asking}
        title="Delete your account?"
        description="Your courses and files will be deleted. You can't undo this."
        onClose={keep}
        secondaryButton={<Button status="action" type="secondary" onClick={keep}>Keep account</Button>}
        // In a real product, show the page people see after their account is gone.
        primaryButton={<Button status="destructive" onClick={keep}>Delete account</Button>}
      />
    </>
  )
}

const meta = preview.meta({
  title: 'Recipes/Delete something safely',
  component: DeleteFileExample,
  // Each dialog needs its own frame in the docs.
  parameters: { docs: { story: { inline: false, height: '420px' } } },
})

/**
 * The title and the buttons name the file and the action. Focus starts on the safe
 * choice. Escape and Close keep the file too.
 */
export const AskFirst = meta.story({
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Delete Budget 2026' })
    await userEvent.click(trigger)
    const dialog = canvas.getByRole('alertdialog', { name: 'Delete Budget 2026?' })
    await expect(dialog).toHaveAccessibleDescription(/removed for everyone in your team/)
    await expect(canvas.getByRole('button', { name: 'Keep file' })).toHaveFocus()

    await userEvent.click(canvas.getByRole('button', { name: 'Keep file' }))
    await expect(canvas.queryByRole('alertdialog')).toBeNull()
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
  },
})

/** The Alert stays until people close it. Focus goes to the next file, and Undo brings the file back. */
export const ConfirmAndOfferUndo = meta.story({
  play: async ({ canvas, userEvent }) => {
    const remove = async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Delete Budget 2026' }))
      await userEvent.click(canvas.getByRole('button', { name: 'Delete file' }))
    }
    await remove()
    await expect(canvas.getByText('Budget 2026 was deleted').closest('[role="status"]')).toBeVisible()
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Delete Holiday plans' })).toHaveFocus())

    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Delete Budget 2026' })).toHaveFocus())
    await remove()
  },
})

/** When nothing is left, focus goes to the name of the list. */
export const TheLastFile = meta.story({
  play: async ({ canvas, userEvent }) => {
    for (const name of allFiles) {
      await userEvent.click(canvas.getByRole('button', { name: `Delete ${name}` }))
      await userEvent.click(canvas.getByRole('button', { name: 'Delete file' }))
    }
    await waitFor(() => expect(canvas.getByRole('heading', { name: 'Your files' })).toHaveFocus())
  },
})

/** Say it in the Dialog, before people decide. */
export const WhenThereIsNoWayBack = meta.story({
  render: () => <DeleteAccountExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete account' }))
    await expect(canvas.getByRole('alertdialog')).toHaveAccessibleDescription(/You can't undo this/)
    await expect(canvas.getByRole('button', { name: 'Keep account' })).toHaveFocus()
  },
})

export const AskFirstMobile = AskFirst.extend({ globals: { viewport: { value: 'mobile1' } } })
export const AskFirstDark = AskFirst.extend({ globals: { theme: 'dark' } })
