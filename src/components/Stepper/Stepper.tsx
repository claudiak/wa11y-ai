import type { MouseEventHandler } from 'react'
import { Icon } from '../Icon/Icon'
import { usePhone } from '../useMedia'
import { useNarrow } from '../useNarrow'

type StepStatus = 'complete' | 'error' | 'current' | 'upcoming'

export interface StepperStep {
  /** A short name, such as "Your files". */
  label: string
  /** Where people go back to it. Only steps that are done or need a fix are links. */
  href: string
  /** Leave it out: steps before the current one are done, and the others are still to do. */
  status?: 'complete' | 'error' | 'upcoming'
  /** For apps that change pages without loading them again. */
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

export interface StepperProps {
  steps: StepperStep[]
  /** The number of the step people are on, starting at 1. */
  current: number
  /**
   * Horizontal is for up to 5 short steps, and vertical for longer names. Auto is
   * horizontal, and compact on small screens or in a narrow space.
   */
  view?: 'auto' | 'horizontal' | 'vertical' | 'compact'
  /** The name of the navigation for screen readers. */
  label?: string
  statusText?: Record<StepStatus, string>
  /** The words of the compact view. */
  positionText?: (current: number, total: number) => string
  nextText?: (label: string) => string
}

/**
 * Shows the steps of a form and where people are. After moving, put focus on the
 * heading of the new step, and update the title of the page, such as "Step 2 of 4:
 * Your files". Keep everything people typed. For one task that takes time, use ProgressBar.
 */
export function Stepper({
  steps,
  current,
  view = 'auto',
  label = 'Progress',
  statusText = {
    complete: 'Done',
    error: 'Needs a fix',
    current: 'You are here',
    upcoming: 'To do',
  },
  positionText = (current, total) => `Step ${current} of ${total}`,
  nextText = (label) => `Next: ${label}`,
}: StepperProps) {
  const isPhone = usePhone()
  // Each step needs about 110px, so its words stay whole.
  const { ref, isNarrow } = useNarrow<HTMLElement>(steps.length * 110)
  const shown = view === 'auto' ? (isPhone || isNarrow ? 'compact' : 'horizontal') : view

  if (shown === 'compact') {
    const next = steps[current]
    return (
      <nav ref={ref} className="wa11y-stepper" data-view="compact" aria-label={label}>
        <p className="wa11y-stepper-small">{positionText(current, steps.length)}</p>
        <p className="wa11y-stepper-current">{steps[current - 1]?.label}</p>
        <div className="wa11y-stepper-segments" aria-hidden="true">
          {steps.map((step, index) => (
            <span key={step.label} data-done={index < current || undefined} />
          ))}
        </div>
        {next && <p className="wa11y-stepper-small">{nextText(next.label)}</p>}
      </nav>
    )
  }

  return (
    <nav ref={ref} className="wa11y-stepper" data-view={shown} aria-label={label}>
      <ol>
        {steps.map((step, index) => {
          const number = index + 1
          const status: StepStatus =
            number === current
              ? 'current'
              : (step.status ?? (number < current ? 'complete' : 'upcoming'))
          const text = (
            <>
              <span className="wa11y-step-label">{step.label}</span>
              <span className="wa11y-visually-hidden">, </span>
              <span className="wa11y-step-status">{statusText[status]}</span>
            </>
          )
          return (
            <li key={step.label} data-status={status} aria-current={status === 'current' ? 'step' : undefined}>
              <div className="wa11y-step-marker" aria-hidden="true">
                <span>
                  {status === 'complete' && <Icon name="check" size={20} />}
                  {status === 'error' && <Icon name="error" size={20} />}
                  {(status === 'current' || status === 'upcoming') && number}
                </span>
              </div>
              {status === 'complete' || status === 'error' ? (
                <a className="wa11y-step-text" href={step.href} onClick={step.onClick}>
                  {text}
                </a>
              ) : (
                <div className="wa11y-step-text">{text}</div>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
