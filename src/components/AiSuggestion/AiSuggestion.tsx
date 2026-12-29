import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { AiLabel } from '../AiLabel/AiLabel'
import { AiStatus } from '../AiStatus/AiStatus'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'

export interface AiSuggestionProps {
  /** What it is, such as "Suggested alt text". Also the name of the group. */
  title: string
  status: 'working' | 'ready' | 'used' | 'error'
  /** The text the AI proposes. */
  children?: ReactNode
  /** What the AI is doing, such as "Looking at your picture". */
  workingMessage?: string
  /** Say where the text went, and that people can still change it. */
  usedMessage?: string
  /** Start with "Error:", and say how to go on without the AI. */
  errorMessage?: string
  helperText?: string
  /** Fill in the field, and move focus to it. Without this, there is nothing to press, only to read. */
  onUse?: () => void
  /** People want to write it themselves. Close the suggestion, and move focus to the field. */
  onDecline?: () => void
  /** Put back what was in the field before. */
  onUndo?: () => void
  onStop?: () => void
  onRetry?: () => void
  /** The words on the buttons, and what screen readers hear when the suggestion arrives. */
  words?: Partial<typeof defaultWords>
}

const defaultWords = {
  use: 'Use this text',
  decline: 'Write my own',
  undo: 'Undo',
  stop: 'Stop',
  retry: 'Try again',
  ready: 'Suggestion ready',
}

/**
 * Shows something AI proposes, so people can use it, change it or leave it. Start it only when
 * people ask, never fill in a field without asking, and always offer another way. Don't send
 * passwords, health or bank details to an AI.
 */
export function AiSuggestion({
  title,
  status,
  children,
  workingMessage = 'Writing a suggestion',
  usedMessage = 'Added. You can still change it',
  errorMessage = 'Error: we could not make a suggestion. You can still write your own',
  helperText = 'AI can be wrong. Check it before you use it.',
  onUse,
  onDecline,
  onUndo,
  onStop,
  onRetry,
  words,
}: AiSuggestionProps) {
  const text = { ...defaultWords, ...words }
  const titleId = useId()
  const group = useRef<HTMLDivElement>(null)
  const lastFocused = useRef<HTMLElement | null>(null)

  // The buttons change with the status. If the one with focus is gone, the group gets focus,
  // so people keep their place and a second press does nothing.
  useLayoutEffect(() => {
    const isLost = lastFocused.current && !lastFocused.current.isConnected
    if (isLost && document.activeElement === document.body) {
      group.current?.focus({ preventScroll: true })
    }
    if (isLost) lastFocused.current = null
  }, [status])

  const buttons = {
    working: onStop && (
      <Button key="stop" type="secondary" leadingIcon="stop" onClick={onStop}>{text.stop}</Button>
    ),
    ready: (onUse || onDecline) && (
      <>
        {onUse && <Button key="use" onClick={onUse}>{text.use}</Button>}
        {onDecline && <Button key="decline" type="secondary" onClick={onDecline}>{text.decline}</Button>}
      </>
    ),
    used: onUndo && <Button key="undo" type="secondary" onClick={onUndo}>{text.undo}</Button>,
    error: onRetry && (
      <Button key="retry" type="secondary" leadingIcon="refresh" onClick={onRetry}>{text.retry}</Button>
    ),
  }[status]

  return (
    <div
      ref={group}
      role="group"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="wa11y-ai-suggestion"
      onFocus={(event) => {
        lastFocused.current = event.target === event.currentTarget ? null : event.target
      }}
    >
      <AiLabel type="suggestion" />
      <p id={titleId} className="wa11y-ai-suggestion-title">{title}</p>
      {(status === 'ready' || status === 'used') && (
        <div className="wa11y-ai-suggestion-text">{children}</div>
      )}
      {/* One region that stays, so screen readers hear each change once. */}
      <div role="status" className={status === 'ready' ? 'wa11y-visually-hidden' : undefined}>
        {status === 'working' && <AiStatus status="writing" announced={false}>{workingMessage}</AiStatus>}
        {status === 'ready' && text.ready}
        {status === 'used' && (
          <p className="wa11y-ai-suggestion-used">
            <Icon name="check-circle" />
            <span>{usedMessage}</span>
          </p>
        )}
        {status === 'error' && <AiStatus status="error" announced={false}>{errorMessage}</AiStatus>}
      </div>
      {status === 'ready' && helperText && <p className="wa11y-ai-suggestion-help">{helperText}</p>}
      {buttons && <div key={status} className="wa11y-ai-suggestion-actions">{buttons}</div>}
    </div>
  )
}
