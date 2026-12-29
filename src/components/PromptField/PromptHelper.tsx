import type { ReactNode } from 'react'
import { AiHelper } from '../AiHelper/AiHelper'
import { AiStatus } from '../AiStatus/AiStatus'
import { aiStatusPoses, type AiStatusValue } from '../AiStatus/poses'

interface PromptHelperProps {
  status: AiStatusValue
  message?: ReactNode
  answer?: string
  /** The field. */
  children: ReactNode
}

/** Ally behind the top edge of the field, with the status in words. Used inside PromptField. */
export function PromptHelper({ status, message, answer, children }: PromptHelperProps) {
  const pose = aiStatusPoses[status]

  return (
    <div className="wa11y-prompt-helper">
      <div className="wa11y-prompt-helper-top">
        <span className="wa11y-prompt-helper-big">
          <AiHelper pose={pose} width={150} />
        </span>
        <AiStatus
          status={status}
          answer={answer}
          size="small"
          helper={
            <span className="wa11y-prompt-helper-small">
              <AiHelper size="small" pose={pose} />
            </span>
          }
        >
          {message}
        </AiStatus>
      </div>
      <div className="wa11y-prompt-helper-field">{children}</div>
    </div>
  )
}
