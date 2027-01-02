import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Alert } from '../components/Alert/Alert'
import { Button } from '../components/Button/Button'
import { FileItem } from '../components/FileUpload/FileItem'
import { FileUpload } from '../components/FileUpload/FileUpload'
import { IconButton } from '../components/IconButton/IconButton'
import { FloatingMenu } from '../components/Navigation/FloatingMenu'
import { Header } from '../components/Navigation/Header'
import { footerLinks, logo, mainLinks, mobileMenu, tools } from '../components/Navigation/example-links'
import { Footer } from '../components/PageLayout/Footer'
import { PageLayout } from '../components/PageLayout/PageLayout'
import { TextArea } from '../components/TextArea/TextArea'
import { TextField } from '../components/TextField/TextField'
import { useSmallScreen } from '../components/useMedia'
import { ExampleChat } from '../recipes/ExampleChat'
import { useExampleChat, type ExampleMessage } from '../recipes/use-example-chat'

const messages: ExampleMessage[] = [
  { id: 1, from: 'you', text: 'How do I add captions?' },
  {
    id: 2,
    from: 'ai',
    text: 'First publish or save the video. Then choose Captions, and Add captions.',
    details: 'You can write them yourself or upload a file.',
  },
]

const answer = {
  text: 'Yes. You can change the title and the description after you publish.',
  details: 'People see the change in a few minutes.',
}

const links = mainLinks.map((link) => ({ ...link, current: false }))

interface HelpPanelProps {
  onClose: () => void
  children: ReactNode
}

/** Next to the page on a big screen. On a small one it is a dialog, so Tab stays inside it. */
function HelpPanel({ onClose, children }: HelpPanelProps) {
  const isSmallScreen = useSmallScreen()
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    dialog.current?.showModal()
    title.current?.focus()
  }, [isSmallScreen])

  const content = (
    <div className="wa11y-page-panel-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 16 }}>
        <h2 ref={title} id="help-title" tabIndex={-1} style={{ margin: 0 }}>Ask Ally</h2>
        <IconButton icon="close" type="ghost" tooltipPosition="bottom" aria-label="Close help" onClick={onClose} />
      </div>
      <p style={{ margin: 0 }}>Ally is an AI, not a person. It can be wrong, so check important things.</p>
      {children}
    </div>
  )

  if (isSmallScreen) {
    return (
      <dialog
        ref={dialog}
        className="wa11y-page-panel"
        aria-labelledby="help-title"
        onCancel={(event) => {
          // Escape. The file field inside can also send "cancel", so check the target.
          if (event.target !== event.currentTarget) return
          event.preventDefault()
          onClose()
        }}
      >
        {content}
      </dialog>
    )
  }
  return (
    <section
      className="wa11y-page-panel"
      aria-labelledby="help-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
    >
      {content}
    </section>
  )
}

function PublishForm() {
  const [hasFile, setHasFile] = useState(true)
  const [title, setTitle] = useState('How to plant tomatoes')
  const [error, setError] = useState<string>()
  const [message, setMessage] = useState('')
  const field = useRef<HTMLInputElement>(null)
  const fileArea = useRef<HTMLDivElement>(null)
  const wasDeleted = useRef(false)

  // The Delete button is gone, so focus moves to the place to add another file.
  useEffect(() => {
    if (hasFile || !wasDeleted.current) return
    fileArea.current?.querySelector('button')?.focus()
  }, [hasFile])

  return (
    <form
      noValidate
      style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24 }}
      onSubmit={(event) => {
        event.preventDefault()
        setMessage('')
        if (title.trim()) return setMessage('Your video is published')
        setError('Error: write a title')
        field.current?.focus()
      }}
    >
      <div ref={fileArea}>
        {hasFile ? (
          <ul role="list" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            <FileItem
              name="tomatoes.mp4"
              size="84 MB"
              status="uploaded"
              onDelete={() => {
                wasDeleted.current = true
                setHasFile(false)
              }}
            />
          </ul>
        ) : (
          <FileUpload label="Your video" helperText="MP4, up to 100 MB" accept=".mp4" maxSize="100MB" onAdd={() => setHasFile(true)} />
        )}
      </div>
      <TextField
        ref={field}
        label="Title"
        helperText="People see this first"
        value={title}
        error={error}
        onChange={(event) => {
          setTitle(event.target.value)
          setError(undefined)
        }}
      />
      <TextArea
        label="Description"
        helperText="Say what people learn in this video"
        defaultValue="Three steps to plant tomatoes in a small garden."
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Button htmlType="submit">Publish video</Button>
        <Button type="secondary" onClick={() => setMessage('Your video is saved. Only you can see it')}>Save for later</Button>
      </div>
      <Alert status="success" title={message || 'Saved'} open={message !== ''} onClose={() => setMessage('')} />
    </form>
  )
}

/** The answers are an example. In your app they come from your AI. */
function PublishYourVideo() {
  const [open, setOpen] = useState(false)
  const isSmallScreen = useSmallScreen()
  const button = useRef<HTMLButtonElement>(null)
  // The chat is here, not in the panel, so it keeps the messages when people close it.
  const chat = useExampleChat({ first: messages, answer })

  return (
    <PageLayout
      title="Publish your video"
      header={<Header logo={logo} links={links} tools={tools} menu={mobileMenu} />}
      footer={<Footer logo={logo} links={footerLinks} />}
      floatingMenu={<FloatingMenu links={links} />}
      panel={
        open && (
          <HelpPanel
            onClose={() => {
              setOpen(false)
              // After the dialog is gone. Before that, the page behind it can't have focus.
              setTimeout(() => button.current?.focus())
            }}
          >
            <ExampleChat chat={chat} headingLevel={3} />
          </HelpPanel>
        )
      }
    >
      <div>
        <Button
          ref={button}
          type="secondary"
          aria-expanded={isSmallScreen ? undefined : open}
          aria-haspopup={isSmallScreen ? 'dialog' : undefined}
          onClick={() => setOpen(!open)}
        >
          Ask Ally for help
        </Button>
      </div>
      <PublishForm />
    </PageLayout>
  )
}

/**
 * Help from an AI next to a form. It opens only when people press "Ask Ally for help", and focus
 * moves to its title. Close help or Escape closes it, and focus goes back to the button. The chat
 * and the form keep what people wrote.
 *
 * From 1024px it is a region next to the page, which people can still use. On smaller screens it
 * covers the whole screen as a dialog, so Tab stays inside it.
 */
const meta = preview.meta({
  title: 'Templates/Help panel',
  component: PublishYourVideo,
  parameters: { docs: { story: { inline: false, height: '720px' } } },
  decorators: [(Story) => <div style={{ margin: -24 }}><Story /></div>],
})

/** Press "Ask Ally for help". */
export const Closed = meta.story()

export const Public = meta.story({
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ask Ally for help' }))
    const title = await canvas.findByRole('heading', { name: 'Ask Ally' })
    await waitFor(() => expect(title).toHaveFocus())
  },
})

export const LoggedInDark = Public.extend({ globals: { profile: 'logged-in', theme: 'dark' } })
export const PublicMobileClosed = meta.story({ globals: { viewport: { value: 'mobile1' } } })
export const PublicMobile = Public.extend({ globals: { viewport: { value: 'mobile1' } } })
export const LoggedInMobileDark = Public.extend({
  globals: { profile: 'logged-in', theme: 'dark', viewport: { value: 'mobile1' } },
})

/** Escape closes it. Focus goes back to the button, and the question is still there. */
export const CloseAndOpenAgain = meta.story({
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Ask Ally for help' })
    await userEvent.click(button)
    await userEvent.type(await canvas.findByRole('textbox', { name: 'Ask a question' }), 'Can I change')
    await userEvent.click(canvas.getByRole('button', { name: 'Close help' }))
    await waitFor(() => expect(button).toHaveFocus())
    await expect(canvas.queryByRole('heading', { name: 'Ask Ally' })).toBeNull()
    await userEvent.click(button)
    await expect(await canvas.findByRole('textbox', { name: 'Ask a question' })).toHaveValue('Can I change')
  },
})
