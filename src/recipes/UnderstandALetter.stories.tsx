import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { AiLabel } from '../components/AiLabel/AiLabel'
import { ExampleChat } from './ExampleChat'
import { useExampleChat, type ExampleMessage } from './use-example-chat'

/** The words of the letter never change. A note explains the sentence just above it. */
const letter = [
  { text: 'City Water Office', isTitle: true },
  { text: 'Dear customer,' },
  {
    text: 'Our records indicate an outstanding balance of 84.00 euros. Settlement is required no later than 14 March.',
    note: 'Pay 84 euros by 14 March.',
  },
  {
    text: 'Failure to remit may result in additional charges.',
    note: 'Late? It costs more. The letter doesn’t say how much.',
  },
  {
    text: 'Should you be unable to pay in full, you may submit a written request for an extension before 1 March.',
    note: 'Can’t pay it all? Write to them before 1 March. This date comes first.',
  },
  { text: 'Yours faithfully,\nCustomer Accounts' },
]

const paragraph = {
  margin: 0,
  fontSize: 'var(--wa11y-font-size-body-lg)',
  lineHeight: 'var(--wa11y-line-height-body-lg)',
  whiteSpace: 'pre-line',
} as const

function LetterWithNotes() {
  return (
    <section style={{ display: 'grid', gap: 16, justifyItems: 'start' }} aria-labelledby="letter-notes">
      <AiLabel />
      <h2 id="letter-notes" style={{ margin: 0 }}>Notes from Ally, AI helper</h2>
      <div style={{ display: 'grid', gap: 12, width: '100%', paddingBlock: 16 }}>
        {letter.map(({ text, note, isTitle }) =>
          note ? (
            <div
              key={text}
              style={{
                display: 'grid',
                gap: 8,
                padding: '14px 20px 20px',
                // Shows the edge of a note in high contrast modes, which remove backgrounds.
                border: '1px solid transparent',
                background: 'var(--wa11y-ai-note)',
                color: 'var(--wa11y-ai-on-note)',
              }}
            >
              <p style={paragraph}>{text}</p>
              <p style={{ margin: 0, fontSize: 'var(--wa11y-font-size-h3)', fontWeight: 700, lineHeight: 1.2 }}>
                <span className="wa11y-visually-hidden">Note: </span>
                {note}
              </p>
            </div>
          ) : (
            <p key={text} style={{ ...paragraph, padding: '14px 20px', fontWeight: isTitle ? 700 : undefined }}>
              {text}
            </p>
          ),
        )}
      </div>
    </section>
  )
}

/** Examples. In your app the answers come from your AI. */
function answer({ id, files = [], text }: ExampleMessage) {
  const isPasted = text.length > 200
  if (id === 1 && files.length === 0 && !isPasted) {
    return {
      text: 'I can’t see your letter yet.',
      details: 'Add a photo or a file with the plus, or paste the words of the letter.',
    }
  }
  if (id === 1 || files.length > 0) {
    return {
      text: 'Pay 84 euros by 14 March. If you can’t, write to them before 1 March.',
      details: 'The letter says you may pay more if you are late. It does not say how much.',
      after: <LetterWithNotes />,
    }
  }
  return {
    text: 'You can ask for more time. Write to them before 1 March.',
    details: 'The letter does not say how much time they give. To be sure, call the City Water Office.',
  }
}

const pageStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 24,
  boxSizing: 'border-box',
  maxWidth: 808,
  minHeight: '100vh',
  marginInline: 'auto',
  padding: 'clamp(16px, 4vw, 24px)',
  paddingBlockEnd: 0,
} as const

function UnderstandALetter() {
  const chat = useExampleChat({
    answer,
    firstQuestion: 'What does this letter want from me?',
    firstFiles: ['letter.pdf'],
  })
  const hasLetter = chat.messages.some(({ after }) => after)
  return (
    <main style={pageStyle}>
      <h1 style={{ margin: 0 }}>Understand a letter</h1>
      <p style={{ margin: 0 }}>
        An AI reads your letter. Nobody else sees it, and we delete it when you close this page.
      </p>
      <ExampleChat
        chat={chat}
        label={hasLetter ? 'Ask about this letter' : undefined}
        placeholder={hasLetter ? 'For example, can I pay later?' : 'For example, what do I have to do?'}
        thinkingMessage={hasLetter ? undefined : 'Reading your letter'}
        acceptedFiles="image/*,.pdf"
      />
    </main>
  )
}

/**
 * Helps people understand a letter or a document. Say first that an AI reads it and who else can
 * see it. Give the short answer first: what to do, and by when. The original stays, and each note
 * sits below the sentence it explains. When the letter does not say something, say that, and never
 * guess. It is not advice about law, money or health: say where to find a person who can help.
 *
 * It is an example: the file stays on your computer, and no AI reads it.
 */
const meta = preview.meta({
  title: 'Recipes/Understand a letter',
  component: UnderstandALetter,
  decorators: [(Story) => <div style={{ margin: -24 }}><Story /></div>],
  parameters: { docs: { story: { inline: false, height: '720px' } } },
})

/** People see the file they added, and can remove it. */
export const AddTheLetter = meta.story()

/** One or two sentences. The details come after, and people can ask more. */
export const TheShortAnswerFirst = meta.story({
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Ask a question' })
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(canvas.getByText('Reading your letter')).toBeInTheDocument()
    await waitFor(() => expect(canvas.getByText('Answer ready')).toBeInTheDocument(), { timeout: 15000 })
    await expect(field).toHaveFocus()
    await expect(field).toHaveAccessibleName('Ask about this letter')
    await expect(canvas.getByRole('region', { name: 'Notes from Ally, AI helper' })).toBeInTheDocument()
  },
})

/** The words of the letter never change. Each note is just below the sentence it explains. */
export const NotesNextToTheLetter = meta.story({
  render: () => <div style={{ maxWidth: 526, padding: 24 }}><LetterWithNotes /></div>,
  parameters: { docs: { story: { inline: true } } },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Note:')).toHaveLength(3)
  },
})

/** With no letter, the AI says so. It never guesses. */
export const WithoutALetter = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove letter.pdf' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(canvas.getByText('Answer ready')).toBeInTheDocument(), { timeout: 15000 })
    await expect(canvas.getByText('I can’t see your letter yet.')).toBeVisible()
  },
})

export const NotesDark = NotesNextToTheLetter.extend({ globals: { theme: 'dark', profile: 'logged-in' } })
export const NotesOnAPhone = NotesNextToTheLetter.extend({ globals: { viewport: { value: 'mobile1' } } })
export const OnAPhone = meta.story({ globals: { viewport: { value: 'mobile1' } } })
