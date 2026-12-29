import type { ReactNode } from 'react'
import { useRoom } from './useRoom'

export interface ChatFooterProps {
  /** A PromptField with a `status`, so it brings the one Ally of the chat. */
  children: ReactNode
}

/**
 * The end of a chat. It keeps the PromptField at the bottom while messages scroll above it.
 * On a short screen only the head of Ally shows. On a very short one, or with the keyboard of
 * a phone open, it scrolls with the page, so it never covers the messages.
 */
export function ChatFooter({ children }: ChatFooterProps) {
  return (
    <div className="wa11y-chat-footer" data-room={useRoom()}>
      {children}
    </div>
  )
}
