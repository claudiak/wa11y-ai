import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '../Icon/Icon'

export type RequirementStatus = 'not-yet' | 'met' | 'missing'

export interface Requirement {
  /** One short, exact rule, such as "12 characters or more". */
  label: string
  /** Use "missing" only after people press the button, never while they type. */
  status: RequirementStatus
}

export interface RequirementsProps {
  /** Says what the rules are for, such as "Your password needs". */
  title: string
  /** Four rules at most. */
  items: Requirement[]
  /** Give the same id to `describedBy` on the TextField, so the rules are read before typing. */
  id?: string
  /** Screen readers hear these words after each rule. */
  statusText?: Record<RequirementStatus, string>
  /** Announced after a pause in typing. */
  announceText?: (met: number, total: number) => string
}

const defaultStatusText = { 'not-yet': 'not met yet', met: 'met', missing: 'missing' }

/** A short list of rules that get a check when each one is met, such as password rules. */
export function Requirements({
  title,
  items,
  id,
  statusText = defaultStatusText,
  announceText = (met, total) => `${met} of ${total} met`,
}: RequirementsProps) {
  const generatedId = useId()
  const titleId = `${id ?? generatedId}-title`
  const summary = announceText(items.filter((item) => item.status === 'met').length, items.length)
  const lastSummary = useRef(summary)
  const [announcement, setAnnouncement] = useState('')

  // Wait for a pause, so changes are never announced on every letter.
  useEffect(() => {
    if (summary === lastSummary.current) return
    const timer = setTimeout(() => {
      lastSummary.current = summary
      setAnnouncement(summary)
    }, 1000)
    return () => clearTimeout(timer)
  }, [summary])

  return (
    <>
      <div id={id ?? generatedId} className="wa11y-requirements">
        <p id={titleId} className="wa11y-requirements-title">
          {title}
        </p>
        <ul role="list" aria-labelledby={titleId}>
          {items.map(({ label, status }) => (
            <li key={label} className="wa11y-requirement" data-status={status}>
              {status === 'not-yet' ? (
                <span className="wa11y-requirement-circle" />
              ) : (
                <Icon name={status === 'met' ? 'check-circle' : 'error'} size={20} />
              )}
              <span>
                {label}
                <span className="wa11y-visually-hidden">, {statusText[status]}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <span role="status" className="wa11y-visually-hidden">
        {announcement}
      </span>
    </>
  )
}
