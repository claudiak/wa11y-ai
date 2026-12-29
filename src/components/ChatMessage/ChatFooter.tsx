import { useSyncExternalStore, type ReactNode } from 'react'
import { AiHelper } from '../AiHelper/AiHelper'
import { AiStatus } from '../AiStatus/AiStatus'
import { aiStatusPoses, type AiStatusValue } from '../AiStatus/poses'

export interface ChatFooterProps {
  /** What the AI is doing. The pose of Ally changes with it. */
  status: AiStatusValue
  /** Your own words for the status. */
  message?: ReactNode
  /** The complete answer, as plain text, so screen readers hear it once. */
  answer?: string
  /** A PromptField. */
  children: ReactNode
}

// The keyboard of a phone makes only the visual viewport smaller.
const subscribe = (onChange: () => void) => {
  const target = window.visualViewport ?? window
  target.addEventListener('resize', onChange)
  return () => target.removeEventListener('resize', onChange)
}

function getRoom() {
  const { height, scale } = window.visualViewport ?? { height: window.innerHeight, scale: 1 }
  // Pinching to zoom changes the height too, but not the room on the page.
  const room = height * scale
  return room >= 600 ? 'big' : room >= 480 ? 'small' : room >= 360 ? 'head' : 'none'
}

/**
 * The end of a chat: the status in words, and one Ally for the whole chat, behind the
 * PromptField. It stays at the bottom while messages scroll above it. In a narrow chat, or
 * with the keyboard of a phone open, only the head shows. Without room for that, only the words.
 */
export function ChatFooter({ status, message, answer, children }: ChatFooterProps) {
  const room = useSyncExternalStore(subscribe, getRoom, () => 'small')
  const pose = aiStatusPoses[status]

  return (
    <div className="wa11y-chat-footer" data-room={room}>
      <div className="wa11y-chat-footer-top">
        <span className="wa11y-chat-footer-big">
          <AiHelper pose={pose} width={150} />
        </span>
        <AiStatus
          status={status}
          answer={answer}
          size="small"
          helper={
            <span className="wa11y-chat-footer-small">
              <AiHelper size="small" pose={pose} />
            </span>
          }
        >
          {message}
        </AiStatus>
      </div>
      <div className="wa11y-chat-footer-field">{children}</div>
    </div>
  )
}
