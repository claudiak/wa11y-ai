import { useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { AiSuggestion } from '../components/AiSuggestion/AiSuggestion'
import { Button } from '../components/Button/Button'
import { TextArea } from '../components/TextArea/TextArea'
import { ExampleChat } from './ExampleChat'
import { useExampleChat, type ExampleAnswer } from './use-example-chat'

const answers = {
  notSure: {
    text: 'I am not sure. The date in this photo is hard to read.',
    details: 'It could be 14 or 17 March. Check it on the letter before you pay.',
  },
  cannotHelp: {
    text: 'I can’t help with this one. A person can.',
    details: 'The support team answers on weekdays, from 9:00 to 17:00.',
    // Open your support form here.
    actions: <Button type="secondary">Contact support</Button>,
  },
}

interface ChatProps {
  question: string
  answer?: ExampleAnswer
  fails?: boolean
  wait?: number
  longerAfter?: number
}

/** Press Send. The answers are examples. */
function Chat({ question, answer = answers.notSure, ...options }: ChatProps) {
  const chat = useExampleChat({ firstQuestion: question, answer, ...options })
  return (
    <div style={{ maxWidth: 526 }}>
      <ExampleChat chat={chat} />
    </div>
  )
}

function NoSuggestionExample() {
  const [status, setStatus] = useState<'working' | 'error'>('error')
  const [text, setText] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const field = useRef<HTMLTextAreaElement>(null)
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 526 }}>
      <AiSuggestion
        title="Suggested alt text"
        status={status}
        workingMessage="Looking at your picture"
        onRetry={() => {
          // The button goes away, so focus moves to the field.
          field.current?.focus()
          setStatus('working')
          timer.current = setTimeout(() => setStatus('error'), 2000)
        }}
        onStop={() => {
          clearTimeout(timer.current)
          field.current?.focus()
          setStatus('error')
        }}
      />
      <TextArea
        ref={field}
        label="Alt text"
        helperText="Say what matters in this picture"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </div>
  )
}

/**
 * AI makes mistakes, so every design with AI needs this. Say what happened in plain words, keep
 * everything people wrote, and always offer another way: Try again, go on without the AI, or
 * reach a person. Focus never moves by itself when something fails.
 */
const meta = preview.meta({
  title: 'Recipes/When the AI fails or is not sure',
  component: Chat,
  parameters: { docs: { story: { inline: false, height: '560px' } } },
})

/** It says so first, and says how to check. */
export const TheAiIsNotSure = meta.story({
  args: { question: 'When do I have to pay?', wait: 100 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(canvas.getByText('Answer ready')).toBeInTheDocument(), { timeout: 15000 })
    await expect(canvas.getByRole('button', { name: /^Try again ?: When do I have to pay/ })).toBeVisible()
  },
})

/** It does not try to guess. It shows the way to a person. */
export const TheAiCannotHelp = meta.story({
  args: { question: 'Can you change the name on my account?', answer: answers.cannotHelp, wait: 100 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(await canvas.findByRole('button', { name: 'Contact support' }, { timeout: 15000 })).toBeVisible()
  },
})

/** The words change after about 10 seconds, so people know it did not stop. Here it is faster. */
export const ItTakesLonger = meta.story({
  args: { question: 'What does this whole contract say?', longerAfter: 800, wait: 60000 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(canvas.getByText('Still working. This can take up to a minute')).toBeInTheDocument(), {
      timeout: 5000,
    })
    await expect(canvas.getByRole('button', { name: 'Stop answer' })).toBeVisible()
  },
})

/** The question stays, and Try again sends it again. */
export const TheAnswerDidNotArrive = meta.story({
  args: {
    question: 'How do I add a caption to a video?',
    answer: { text: 'Open the video, choose Captions, then Add captions.' },
    fails: true,
    wait: 300,
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    const again = { name: /^Try again ?: How do I add a caption/ }
    await expect(await canvas.findByRole('button', again)).toBeVisible()
    await expect(canvas.getByText('How do I add a caption to a video?')).toBeInTheDocument()
    await expect(canvas.getByRole('textbox')).toHaveFocus()
  },
})

/** The button goes away, so focus moves to the field. This time the answer arrives. */
export const TryAgain = TheAnswerDidNotArrive.extend({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await userEvent.click(await canvas.findByRole('button', { name: /^Try again/ }))
    await expect(canvas.getByRole('textbox')).toHaveFocus()
    await waitFor(() => expect(canvas.getByText('Answer ready')).toBeInTheDocument(), { timeout: 15000 })
  },
})

/** The normal field still works, so nobody is blocked. */
export const NoSuggestion = meta.story({
  render: () => <NoSuggestionExample />,
  args: { question: '' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(canvas.getByRole('textbox', { name: 'Alt text' })).toHaveFocus()
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Try again' })).toBeVisible(), { timeout: 5000 })
  },
})

export const Dark = TheAiIsNotSure.extend({ globals: { theme: 'dark', profile: 'logged-in' } })
export const OnAPhone = TheAiIsNotSure.extend({ globals: { viewport: { value: 'mobile1' } } })
