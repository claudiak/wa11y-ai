import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ExampleChat } from './ExampleChat'
import { useExampleChat, type ExampleMessage } from './use-example-chat'

const firstMessages: ExampleMessage[] = [
  { id: 1, from: 'you', text: 'How do I add a caption to a video?' },
  {
    id: 2,
    from: 'ai',
    text: 'Open the video, choose Captions, then Add captions.',
    details: 'You can write them yourself or upload a file. Read them once before you publish.',
  },
]

const answer = {
  text: 'Yes. Choose Create captions, and the AI writes a first version. Names and numbers can be wrong, so check them.',
  details: 'A video of 20 minutes takes about 2 minutes. You can change every line before you publish.',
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

/** The answers are an example. In your app they come from your AI. */
function VideoHelp({ fails = false }: { fails?: boolean }) {
  const chat = useExampleChat({ first: firstMessages, answer, fails })
  return (
    <main style={pageStyle}>
      <h1 style={{ margin: 0 }}>Video help</h1>
      <p style={{ margin: 0 }}>
        You are talking to an AI, not a person. It can be wrong, so check important things.
      </p>
      <ExampleChat chat={chat} />
    </main>
  )
}

/**
 * A whole chat, made with Chat Message, Chat Footer and Prompt Field. Write a question and
 * press Enter. It says first that this is an AI, there is one Ally for the whole chat, and
 * people can always stop. Focus stays in the field, and the complete answer is announced once.
 *
 * The parts are in `src/recipes/ExampleChat.tsx`. The buttons for files and voice only show
 * the design: your app uploads the files and turns speech into text. Leave them out until it does.
 */
const meta = preview.meta({
  title: 'Recipes/Ask an AI',
  component: VideoHelp,
  decorators: [(Story) => <div style={{ margin: -24 }}><Story /></div>],
  parameters: { docs: { story: { inline: false, height: '720px' } } },
})

export const Chat = meta.story({
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Ask a question' })
    await userEvent.type(field, 'Can the AI write them for me?{Enter}')
    await expect(field).toHaveFocus()
    await expect(field).toHaveValue('')
    await expect(canvas.getByText('Thinking about your question')).toBeInTheDocument()
    await waitFor(() => expect(canvas.getByText('Answer ready')).toBeInTheDocument(), { timeout: 15000 })
    await expect(canvas.getAllByRole('heading', { level: 2 })).toHaveLength(4)
    await expect(canvas.getByRole('button', { name: 'Copy answer to: Can the AI write them for me?' })).toBeVisible()
    await expect(field).toHaveFocus()
  },
})

/** What Ally already wrote stays, so people can still read it. Continue writes the rest. */
export const StopTheAnswer = meta.story({
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox')
    await userEvent.type(field, 'Can the AI write them for me?{Enter}')
    await waitFor(() => expect(canvas.getByText(/^Yes\. Choose/)).toBeInTheDocument(), { timeout: 5000 })
    await userEvent.click(canvas.getByRole('button', { name: 'Stop answer' }))
    await expect(canvas.getByText('You stopped this answer')).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: /^Continue the answer/ })).toBeVisible()
    await expect(field).toHaveFocus()
  },
})

/** It is our mistake, so say sorry. The question stays, and Try again sends it again. */
export const AnswerDidNotArrive = meta.story({
  args: { fails: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox'), 'Can the AI write them for me?{Enter}')
    await waitFor(
      () => expect(canvas.getByText('Sorry, something went wrong. The answer did not arrive.')).toBeInTheDocument(),
      { timeout: 5000 },
    )
  },
})

/** Send always works. The line below the field says what is missing. */
export const SendWithNothingWritten = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(canvas.getByRole('textbox')).toHaveFocus()
    await expect(canvas.getByRole('textbox')).toHaveAccessibleDescription('Error: write a question first')
  },
})

export const Dark = meta.story({ globals: { theme: 'dark', profile: 'logged-in' } })
export const OnAPhone = meta.story({ globals: { viewport: { value: 'mobile1' } } })
