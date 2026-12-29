import { useEffect, useState, type ReactNode } from 'react'
import { AiHelper } from '../AiHelper/AiHelper'
import { aiStatusPoses, type AiStatusValue } from './poses'

export interface AiStatusProps {
  status: AiStatusValue
  /** Your own words. Say what is happening, and start an error with "Error:". */
  children?: ReactNode
  /**
   * The complete answer, as plain text. Give it together with status "ready": screen readers
   * hear it once. It is not shown here, because the answer is already on the page.
   */
  answer?: string
  /** Small is for a chat, next to the field. */
  size?: 'default' | 'small'
  /** The picture. Ally's head by default, and null for no picture. */
  helper?: ReactNode
  /** Set it to false only when it already sits inside another role="status". */
  announced?: boolean
}

const messages: Record<AiStatusValue, string> = {
  waiting: 'Ready for your question',
  thinking: 'Thinking about your question',
  writing: 'Writing an answer',
  'taking-longer': 'Still working. This can take up to a minute',
  ready: 'Answer ready',
  stopped: 'You stopped this answer',
  error: 'Error: the answer did not arrive. Your question is still here',
}

/**
 * Says in words what the AI is doing. Keep one in the page and change its status, so screen
 * readers hear each change once. After about 10 seconds, change it to "taking-longer", and
 * keep a way to stop. For other loading, use Spinner.
 */
export function AiStatus({
  status,
  children = messages[status],
  answer = '',
  size = 'default',
  helper = <AiHelper size="small" pose={aiStatusPoses[status]} />,
  announced = true,
}: AiStatusProps) {
  const [heardAnswer, setHeardAnswer] = useState('')
  const newAnswer = status === 'ready' && answer !== heardAnswer ? answer : ''

  // Screen readers have it by then. Without this, people would find the answer twice.
  useEffect(() => {
    if (!newAnswer) return
    const timer = setTimeout(() => setHeardAnswer(newAnswer), 5000)
    return () => clearTimeout(timer)
  }, [newAnswer])

  // The same answer to a new question is announced again.
  if (status !== 'ready' && heardAnswer) setHeardAnswer('')

  return (
    <div className="wa11y-ai-status" data-status={status} data-size={size}>
      {helper}
      <div role={announced ? 'status' : undefined}>
        <p>{children}</p>
        {newAnswer && <p className="wa11y-visually-hidden">{newAnswer}</p>}
      </div>
    </div>
  )
}
