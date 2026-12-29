import { useEffect, useId, useRef, type MouseEvent } from 'react'
import { Icon } from '../Icon/Icon'
import { Link } from '../Link/Link'

export interface FormError {
  /** The id of the field, such as the `id` of a TextField or RadioGroup. */
  fieldId: string
  /** The same words as the message on the field, without "Error:". */
  message: string
}

export interface ErrorSummaryProps {
  /** Every problem, in the order of the form. With no problems, nothing is shown. */
  errors: FormError[]
  /**
   * How many times the form was sent. Each time it goes up, focus moves to the
   * summary, so screen readers read the title.
   */
  sendCount?: number
  /** Leave it out to say how many problems there are, in English. */
  title?: string
  helperText?: string
  /** Fits the title into the headings of the page. It looks the same. */
  headingLevel?: 2 | 3 | 4
}

function goToField(event: MouseEvent, fieldId: string) {
  const field = document.getElementById(fieldId)
  if (!field) return
  event.preventDefault()
  // A Radio Group cannot have focus itself, so go to its selected or first radio.
  const control = field.matches('fieldset')
    ? (field.querySelector<HTMLElement>('input:checked') ?? field.querySelector('input'))
    : field
  control?.focus({ preventScroll: true })
  // Scroll to the label or question, so people see which field it is.
  const label =
    field.querySelector('legend') ?? document.querySelector(`label[for="${CSS.escape(fieldId)}"]`)
  ;(label ?? field).scrollIntoView({ block: 'center' })
}

/**
 * Lists every problem at the top of a long form, with a link to each field. Also
 * show the message on each field, and keep everything the person typed. On a
 * short form, move focus to the first field with an error instead.
 */
export function ErrorSummary({
  errors,
  sendCount = 0,
  title = errors.length === 1 ? 'There is 1 problem' : `There are ${errors.length} problems`,
  helperText = `Fix ${errors.length === 1 ? 'it' : 'them'} and send the form again. Everything you typed is still here.`,
  headingLevel = 2,
}: ErrorSummaryProps) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const Heading = `h${headingLevel}` as const

  useEffect(() => {
    if (sendCount > 0) ref.current?.focus()
  }, [sendCount])

  if (errors.length === 0) return null

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="wa11y-error-summary"
    >
      <div className="wa11y-error-summary-title">
        <Icon name="error" />
        <Heading id={titleId} className="wa11y-h4">
          {title}
        </Heading>
      </div>
      <p>{helperText}</p>
      <ul role="list">
        {errors.map(({ fieldId, message }) => (
          <li key={fieldId}>
            <Link
              type="standalone"
              href={`#${fieldId}`}
              onClick={(event) => goToField(event, fieldId)}
            >
              {message}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
