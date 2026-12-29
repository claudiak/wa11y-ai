import type { ReactNode } from 'react'

export interface ChatMessageProps {
  /** Who wrote it. The person's messages go on the right, in a bubble. The AI's go on the left. */
  from: 'you' | 'ai'
  /** The message. For the AI, one or two sentences with the short answer. */
  children: ReactNode
  /** The rest of an answer from the AI, in normal text. */
  details?: ReactNode
  /** Always visible. For an AI, always say that it is one. */
  name?: string
  /** Only for the AI. Writing and stopped change the words next to the name. */
  status?: 'complete' | 'writing' | 'stopped'
  /** For a message that was not sent. Start with "Error:", and offer Try again in `actions`. */
  error?: ReactNode
  /** Buttons. Say which answer in hidden text, such as "Copy answer about captions". */
  actions?: ReactNode
  /** People with screen readers move between messages by heading. Never skip a level. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** The words of the heading, for another language. Screen readers also hear `hidden`. */
  heading?: { visible: string; hidden?: string }
}

function getHeading(from: string, name: string, status: string) {
  if (from === 'you') return { visible: name, hidden: ' said' }
  if (status === 'writing') return { visible: `${name}, is writing` }
  if (status === 'stopped') return { visible: `${name}. You stopped this answer` }
  return { visible: name, hidden: ' said' }
}

/**
 * One message in a chat with an AI. It says nothing by itself when it changes: AiStatus
 * announces the complete answer once, never word by word. Keep focus in the PromptField.
 */
export function ChatMessage({
  from,
  children,
  details,
  name = from === 'you' ? 'You' : 'Ally, AI helper',
  status = 'complete',
  error,
  actions,
  headingLevel = 2,
  heading = getHeading(from, name, status),
}: ChatMessageProps) {
  const Heading = `h${headingLevel}` as const

  return (
    <div className="wa11y-chat-message" data-from={from}>
      <Heading>
        {heading.visible}
        {heading.hidden && <span className="wa11y-visually-hidden">{heading.hidden}</span>}
      </Heading>
      <div className="wa11y-chat-message-text">{children}</div>
      {details && <div className="wa11y-chat-message-details">{details}</div>}
      {error && <p className="wa11y-chat-message-error">{error}</p>}
      {actions && <div className="wa11y-chat-message-actions">{actions}</div>}
    </div>
  )
}
