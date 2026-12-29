import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import type { AiStatusValue } from '../components/AiStatus/poses'
import { Button } from '../components/Button/Button'
import { ChatFooter } from '../components/ChatMessage/ChatFooter'
import { ChatMessage } from '../components/ChatMessage/ChatMessage'
import { PromptField } from '../components/PromptField/PromptField'

interface Message {
  id: number
  from: 'you' | 'ai'
  text: string
  details?: string
  status?: 'complete' | 'writing' | 'stopped' | 'failed'
}

const answer = {
  text: 'Yes. Choose Create captions, and the AI writes a first version. Names and numbers can be wrong, so check them.',
  details: 'A video of 20 minutes takes about 2 minutes. You can change every line before you publish.',
}

const firstMessages: Message[] = [
  { id: 1, from: 'you', text: 'How do I add a caption to a video?' },
  {
    id: 2,
    from: 'ai',
    text: 'Open the video, choose Captions, then Add captions.',
    details: 'You can write them yourself or upload a file. Read them once before you publish.',
  },
]

const words = answer.text.split(' ')
const isBusy = (status: AiStatusValue) => ['thinking', 'writing', 'taking-longer'].includes(status)

/** The answers are an example. In your app they come from your AI. */
function VideoHelp({ fails = false }: { fails?: boolean }) {
  const [messages, setMessages] = useState(firstMessages)
  const [status, setStatus] = useState<AiStatusValue>('waiting')
  const [question, setQuestion] = useState('')
  const [willFail, setWillFail] = useState(fails)
  const [copied, setCopied] = useState<number>()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const field = useRef<HTMLTextAreaElement>(null)
  const lastHeight = useRef(Infinity)
  useEffect(() => () => clearTimeout(timer.current), [])

  // The page follows the answer, but not when people scrolled up to read.
  useLayoutEffect(() => {
    const { scrollHeight } = document.documentElement
    if (window.scrollY + window.innerHeight >= lastHeight.current - 8) window.scrollTo({ top: scrollHeight })
    lastHeight.current = scrollHeight
  }, [messages, status])

  const changeLast = (change: Partial<Message>) =>
    setMessages((all) => [...all.slice(0, -1), { ...all.at(-1)!, ...change }])

  function write(count: number) {
    if (count > words.length) {
      changeLast({ ...answer, status: 'complete' })
      setStatus('ready')
      return
    }
    changeLast({ text: words.slice(0, count).join(' '), status: 'writing' })
    timer.current = setTimeout(() => write(count + 1), 90)
  }

  function start(history: Message[]) {
    clearTimeout(timer.current)
    setMessages(history)
    setStatus('thinking')
    // A new question always goes to the end.
    lastHeight.current = 0
    timer.current = setTimeout(() => {
      const id = history.at(-1)!.id + 1
      if (willFail) {
        setWillFail(false)
        setMessages([
          ...history,
          {
            id,
            from: 'ai',
            text: 'Sorry, something went wrong. The answer did not arrive.',
            details: 'This is our mistake, not yours. Your question is still here.',
            status: 'failed',
          },
        ])
        setStatus('error')
      } else {
        setMessages([...history, { id, from: 'ai', text: '', status: 'writing' }])
        setStatus('writing')
        write(1)
      }
    }, 1200)
  }

  function stop() {
    clearTimeout(timer.current)
    if (status === 'writing') changeLast({ status: 'stopped' })
    setStatus('stopped')
  }

  // The button goes away, so focus moves to the field.
  function again(index: number) {
    field.current?.focus()
    start(messages.slice(0, index))
  }

  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        boxSizing: 'border-box',
        maxWidth: 808,
        minHeight: '100vh',
        marginInline: 'auto',
        padding: 'clamp(16px, 4vw, 24px)',
        paddingBlockEnd: 0,
        color: 'var(--wa11y-text-primary)',
      }}
    >
      <h1 style={{ margin: 0 }}>Video help</h1>
      <p style={{ margin: 0 }}>
        You are talking to an AI, not a person. It can be wrong, so check important things.
      </p>
      {messages.map(({ id, from, text, details, status: state = 'complete' }, index) => (
        <ChatMessage
          key={id}
          from={from}
          status={state === 'failed' ? 'complete' : state}
          details={details}
          actions={
            from === 'ai' && state !== 'writing' && !isBusy(status) && (
              <>
                {state === 'complete' && (
                  <Button
                    type="secondary"
                    onClick={() => {
                      // Some browsers do not allow it. Then nothing changes.
                      navigator.clipboard?.writeText(`${text} ${details ?? ''}`).then(() => setCopied(id), () => {})
                    }}
                  >
                    {copied === id ? 'Copied' : 'Copy answer'}
                    <span className="wa11y-visually-hidden"> to: {messages[index - 1].text}</span>
                  </Button>
                )}
                <Button type="secondary" leadingIcon="refresh" onClick={() => again(index)}>
                  Try again
                  <span className="wa11y-visually-hidden">: {messages[index - 1].text}</span>
                </Button>
              </>
            )
          }
        >
          {text}
        </ChatMessage>
      ))}
        <ChatFooter status={status} answer={`${answer.text} ${answer.details}`}>
          <div style={{ paddingBlockEnd: 16 }}>
            <PromptField
              ref={field}
              value={question}
              onChange={setQuestion}
              placeholder="For example, how do I add a caption?"
              writing={isBusy(status)}
              onStop={stop}
              onSend={(text) => {
                setQuestion('')
                start([...messages, { id: messages.at(-1)!.id + 1, from: 'you', text }])
              }}
            />
          </div>
        </ChatFooter>
    </main>
  )
}

/**
 * A whole chat, made with Chat Message, Chat Footer and Prompt Field. Write a question and
 * press Enter. It says first that this is an AI, there is one Ally for the whole chat, and
 * people can always stop. Focus stays in the field, and the complete answer is announced once.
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
    await expect(field).toHaveFocus()
  },
})

export const StopTheAnswer = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox'), 'Can the AI write them for me?{Enter}')
    await waitFor(() => expect(canvas.getByText('Writing an answer')).toBeInTheDocument(), { timeout: 5000 })
    await userEvent.click(canvas.getByRole('button', { name: 'Stop answer' }))
    await expect(canvas.getByText('You stopped this answer')).toBeInTheDocument()
    await expect(canvas.getByRole('textbox')).toHaveFocus()
  },
})

/** The first try fails. The question is still there, and Try again sends it again. */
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

export const Dark = meta.story({ globals: { theme: 'dark', profile: 'logged-in' } })
export const OnAPhone = meta.story({ globals: { viewport: { value: 'mobile1' } } })
