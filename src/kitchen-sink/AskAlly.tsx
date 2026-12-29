import { useEffect, useRef, useState } from 'react'
import type { AiStatusValue } from '../components/AiStatus/poses'
import { Button } from '../components/Button/Button'
import { ChatMessage } from '../components/ChatMessage/ChatMessage'
import { Link } from '../components/Link/Link'
import { PromptField } from '../components/PromptField/PromptField'
import { Section } from './Section'
import { stack } from './layout'

interface Message {
  id: number
  from: 'you' | 'ai'
  text: string
  details?: string
  status?: 'complete' | 'writing' | 'stopped' | 'failed'
}

const answer = {
  text: 'Yes. Choose Create captions, and the AI writes a first version.',
  details: 'Names and numbers can be wrong, so check them before you publish.',
}
const words = answer.text.split(' ')

/** The answers are an example, not a real AI. The second question fails, to test the error. */
export function AskAlly() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, from: 'you', text: 'How do I add a caption to a video?' },
    {
      id: 2,
      from: 'ai',
      text: 'Open the video, choose Captions, then Add captions.',
      details: 'You can write them yourself or upload a file.',
    },
  ])
  const [status, setStatus] = useState<AiStatusValue>('waiting')
  const [question, setQuestion] = useState('')
  const [files, setFiles] = useState<string[]>([])
  const [listening, setListening] = useState(false)
  const asked = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const isBusy = status === 'thinking' || status === 'writing'
  const changeLast = (change: Partial<Message>) =>
    setMessages((all) => [...all.slice(0, -1), { ...all.at(-1)!, ...change }])

  function write(count: number) {
    if (count > words.length) {
      changeLast({ ...answer, status: 'complete' })
      setStatus('ready')
      return
    }
    changeLast({ text: words.slice(0, count).join(' ') })
    timer.current = setTimeout(() => write(count + 1), 120)
  }

  function ask(history: Message[]) {
    asked.current += 1
    setMessages(history)
    setStatus('thinking')
    timer.current = setTimeout(() => {
      const id = history.at(-1)!.id + 1
      if (asked.current === 2) {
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
        return
      }
      setMessages([...history, { id, from: 'ai', text: '', status: 'writing' }])
      setStatus('writing')
      write(1)
    }, 1800)
  }

  return (
    <Section id="ask-ally" title="Ask Ally">
      <p style={{ margin: 0 }}>
        In a real product, Ally is an AI and can be wrong. Here the answers are written before, and always the same.
      </p>
      <div style={{ ...stack, justifyItems: 'stretch', gap: 24, width: '100%', maxWidth: 760 }}>
        {messages.map(({ id, from, text, details, status: state = 'complete' }, index) => (
          <ChatMessage
            key={id}
            from={from}
            headingLevel={3}
            status={state === 'failed' ? 'complete' : state}
            details={details}
            actions={
              from === 'ai' && index > 1 && state !== 'writing' && !isBusy && (
                <Button
                  type="secondary"
                  leadingIcon="refresh"
                  onClick={() => {
                    // The button goes away, so focus moves to the field.
                    field.current?.focus()
                    ask(messages.slice(0, index))
                  }}
                >
                  Try again
                  <span className="wa11y-visually-hidden">: {messages[index - 1].text}</span>
                </Button>
              )
            }
          >
            {text}
          </ChatMessage>
        ))}
        <PromptField
          ref={field}
          value={question}
          onChange={setQuestion}
          status={status}
          answer={`${answer.text} ${answer.details}`}
          placeholder="For example, how do I add a caption?"
          onSend={(text) => {
            setQuestion('')
            setFiles([])
            setListening(false)
            ask([...messages, { id: messages.at(-1)!.id + 1, from: 'you', text }])
          }}
          onStop={() => {
            clearTimeout(timer.current)
            if (status === 'writing') changeLast({ status: 'stopped' })
            setStatus('stopped')
          }}
          files={files}
          onAddFiles={(added) => setFiles([...files, ...added.map(({ name }) => name)])}
          onRemoveFile={(index) => setFiles(files.filter((_, other) => other !== index))}
          listening={listening}
          onListeningChange={setListening}
        />
        <p style={{ margin: 0 }}>
          The microphone only shows the design: it does not listen. Ally is by Claudia Kich, from{' '}
          <Link href="https://wa11y.io">wa11y.io</Link>, and is shared under CC BY 4.0.
        </p>
      </div>
    </Section>
  )
}
