import { useId, type CSSProperties } from 'react'
import { FieldMessage } from '../FieldMessage/FieldMessage'

export interface ProgressBarProps {
  /** Says what is in progress, such as "Uploading files". */
  label: string
  /** From 0 to 100. Leave it out when the amount is not known. Never guess it. */
  value?: number
  /** Extra help, such as "3 files". The complete and error messages take its place. */
  helperText?: string
  /** Shown and announced at 100. */
  completeMessage?: string
  /** Say what to do, such as "Error: the upload stopped. Try again". It is announced. */
  error?: string
}

/**
 * Shows how much of a task is done. It announces the end and errors, but not every
 * percent. Put a Cancel button next to it when people can stop the task. For the
 * steps of a form, use a stepper.
 */
export function ProgressBar({
  label,
  value,
  helperText,
  completeMessage = 'Done',
  error,
}: ProgressBarProps) {
  const id = useId()
  const percent = value === undefined ? undefined : Math.round(Math.min(Math.max(value, 0), 100))
  const isComplete = !error && percent === 100
  const status = error ? 'error' : isComplete ? 'complete' : percent === undefined ? 'unknown' : undefined

  return (
    <div className="wa11y-progress-bar" data-status={status}>
      <div className="wa11y-progress-bar-label">
        <span id={`${id}-label`}>{label}</span>
        {/* The bar already tells screen readers the amount. */}
        {percent !== undefined && <span aria-hidden="true">{percent}%</span>}
      </div>
      <div
        role="progressbar"
        className="wa11y-progress-bar-track"
        aria-labelledby={`${id}-label`}
        aria-describedby={helperText && !status ? `${id}-helper` : undefined}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span style={{ '--_value': `${percent ?? 0}%` } as CSSProperties} />
      </div>
      {helperText && !error && !isComplete && (
        <FieldMessage id={`${id}-helper`}>{helperText}</FieldMessage>
      )}
      {/* Always in the page, so screen readers hear the message when it arrives. */}
      <div role="status">
        {isComplete && <FieldMessage status="success">{completeMessage}</FieldMessage>}
      </div>
      <div role="alert">{error && <FieldMessage status="error">{error}</FieldMessage>}</div>
    </div>
  )
}
