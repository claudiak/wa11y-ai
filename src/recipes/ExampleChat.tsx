/** The messages and the field of a chat, for the recipes and templates. */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../components/Button/Button'
import { ChatFooter } from '../components/ChatMessage/ChatFooter'
import { ChatMessage } from '../components/ChatMessage/ChatMessage'
import { PromptField } from '../components/PromptField/PromptField'
import type { ExampleChatState } from './use-example-chat'

const hidden = (text: string) => <span className="wa11y-visually-hidden">{text}</span>

interface ExampleChatProps {
  chat: ExampleChatState
  label?: string
  placeholder?: string
  /** What the AI does before it writes, such as "Reading your letter". */
  thinkingMessage?: ReactNode
  headingLevel?: 2 | 3
  acceptedFiles?: string
}

export function ExampleChat({
  chat,
  label,
  placeholder = 'For example, how do I add a caption?',
  thinkingMessage,
  headingLevel = 2,
  acceptedFiles,
}: ExampleChatProps) {
  const { messages, status, files } = chat
  const [copied, setCopied] = useState<number>()
  const field = useRef<HTMLTextAreaElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const lastEnd = useRef<number>(undefined)
  const last = messages.at(-1)

  // Follows the answer, so its last words stay above the field. It stops when people scroll up
  // to read, and it does not run past an answer that has more below it.
  useLayoutEffect(() => {
    const scroller = box.current!.closest('.wa11y-page-panel-content') ?? document.documentElement
    const top = scroller === document.documentElement ? 0 : scroller.getBoundingClientRect().top
    const end = box.current!.getBoundingClientRect().bottom - top + scroller.scrollTop - scroller.clientHeight
    const isFollowing = lastEnd.current !== undefined && scroller.scrollTop >= lastEnd.current - 8
    if (isFollowing && end > scroller.scrollTop && !last?.after) scroller.scrollTop = end
    lastEnd.current = end
  }, [messages, status, last])

  // The button goes away, so focus moves to the field. A new question always goes to the end.
  function restart(action: () => void) {
    field.current?.focus()
    lastEnd.current = 0
    action()
  }

  return (
    <div ref={box} style={{ display: 'flex', flex: 1, flexDirection: 'column', gap: 24, minWidth: 0 }}>
      {messages.map(({ id, from, text, details, actions, after, files: sent = [], whole, status: state = 'complete' }, index) => {
        const asked = messages[index - 1]?.text ?? ''
        const isLast = index === messages.length - 1
        return (
          <div key={id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24 }}>
            <ChatMessage
              from={from}
              headingLevel={headingLevel}
              status={state === 'failed' ? 'complete' : state}
              details={details ?? (sent.length > 0 && `With ${sent.join(', ')}`)}
              actions={
                from === 'ai' && state !== 'writing' && !chat.isBusy && (actions ?? (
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
                        {hidden(` to: ${asked}`)}
                      </Button>
                    )}
                    {state === 'stopped' && isLast && whole && (
                      <Button type="secondary" leadingIcon="arrow-forward" onClick={() => restart(chat.goOn)}>
                        Continue
                        {hidden(` the answer to: ${asked}`)}
                      </Button>
                    )}
                    <Button type="secondary" leadingIcon="refresh" onClick={() => restart(() => chat.tryAgain(index))}>
                      Try again
                      {hidden(`: ${asked}`)}
                    </Button>
                  </>
                ))
              }
            >
              {text}
            </ChatMessage>
            {state === 'complete' && after}
          </div>
        )
      })}
      <ChatFooter>
        <div style={{ paddingBlockEnd: 16 }}>
          <PromptField
            ref={field}
            label={label}
            placeholder={placeholder}
            value={chat.question}
            onChange={chat.setQuestion}
            status={status}
            statusMessage={status === 'thinking' ? thinkingMessage : undefined}
            answer={last?.from === 'ai' ? `${last.text} ${last.details ?? ''}` : ''}
            onStop={chat.stop}
            onSend={(text) => restart(() => chat.send(text))}
            acceptedFiles={acceptedFiles}
            files={files}
            onAddFiles={(added) => chat.setFiles([...files, ...added.map(({ name }) => name)])}
            onRemoveFile={(index) => chat.setFiles(files.filter((_, other) => other !== index))}
            listening={chat.listening}
            onListeningChange={chat.setListening}
          />
        </div>
      </ChatFooter>
    </div>
  )
}
