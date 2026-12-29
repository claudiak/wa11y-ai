import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { Alert } from '../components/Alert/Alert'
import { Button } from '../components/Button/Button'
import { Checkbox } from '../components/Checkbox/Checkbox'
import { Dropdown } from '../components/Dropdown/Dropdown'
import { ErrorSummary } from '../components/ErrorSummary/ErrorSummary'
import { Radio } from '../components/Radio/Radio'
import { RadioGroup } from '../components/Radio/RadioGroup'
import { Requirements } from '../components/Requirements/Requirements'
import { Stepper } from '../components/Stepper/Stepper'
import { TextField } from '../components/TextField/TextField'
import { Section } from './Section'
import { full, narrow, stack } from './layout'

const rules = [
  { label: '12 characters or more', rule: /.{12}/ },
  { label: '1 number', rule: /\d/ },
  { label: '1 symbol, such as ! or ?', rule: /[^\p{L}\d\s]/u },
]
const languages = ['English', 'Portuguese', 'Spanish'].map((label) => ({ value: label, label }))
const start = { name: '', email: '', language: '', format: '', agree: false, password: '' }

/** "Enter your name" becomes "Error: enter your name" on the field. */
const onField = (message?: string) => message && `Error: ${message[0].toLowerCase()}${message.slice(1)}`

export function Join() {
  const [step, setStep] = useState(1)
  const [values, setValues] = useState(start)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sendCount, setSendCount] = useState(0)
  const [sending, setSending] = useState(false)
  const password = useRef<HTMLInputElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  const set = (change: Partial<typeof start>) => setValues({ ...values, ...change })
  const met = rules.map(({ rule }) => rule.test(values.password))

  function changeStep(next: number) {
    moved.current = true
    setErrors({})
    setStep(next)
  }

  // A new step starts at its title.
  useEffect(() => {
    if (moved.current) heading.current?.focus()
    moved.current = false
  }, [step])

  useEffect(() => {
    if (!sending) return
    const timer = setTimeout(() => {
      setSending(false)
      changeStep(3)
    }, 2000)
    return () => clearTimeout(timer)
  }, [sending])

  function sendDetails(event: SyntheticEvent) {
    event.preventDefault()
    const found: Record<string, string> = {}
    if (!values.name.trim()) found['join-name'] = 'Enter your full name'
    if (!values.email.trim()) found['join-email'] = 'Enter your email'
    else if (!values.email.includes('@')) found['join-email'] = 'Add an @ to your email, such as name@example.com'
    if (!values.language) found['join-language'] = 'Choose a language'
    if (!values.format) found['join-format'] = 'Choose how you want to learn'
    if (!values.agree) found['join-agree'] = 'Agree to the rules of the course'
    setErrors(found)
    setSendCount(sendCount + 1)
    if (Object.keys(found).length === 0) changeStep(2)
  }

  function sendPassword(event: SyntheticEvent) {
    event.preventDefault()
    if (met.includes(false)) {
      setErrors({ password: 'Add what is missing from the list' })
      password.current?.focus()
    } else setSending(true)
  }

  const steps = ['Your details', 'Password', 'Done']

  return (
    <Section id="join" title="Join a course">
      <p style={{ margin: 0 }}>You chose the course Write captions that help. Nothing you type here is sent.</p>
      <div style={full}>
        <Stepper
          label="Steps to join"
          current={step}
          steps={steps.map((label, index) => ({
            label,
            href: '#join',
            status: index + 1 < step ? 'complete' : 'upcoming',
            onClick: (event) => {
              event.preventDefault()
              if (index + 1 < step) changeStep(index + 1)
            },
          }))}
        />
      </div>
      <h3 ref={heading} tabIndex={-1} style={{ margin: 0 }}>{steps[step - 1]}</h3>
      {step === 1 && (
        <form noValidate style={{ ...stack, ...narrow, gap: 24 }} onSubmit={sendDetails}>
          <ErrorSummary
            headingLevel={4}
            sendCount={sendCount}
            errors={Object.entries(errors).map(([fieldId, message]) => ({ fieldId, message }))}
          />
          <TextField id="join-name" label="Full name" autoComplete="name" required value={values.name} onChange={(event) => set({ name: event.target.value })} error={onField(errors['join-name'])} />
          <TextField id="join-email" label="Email" type="email" autoComplete="email" helperText="We send the link of the course here" required value={values.email} onChange={(event) => set({ email: event.target.value })} error={onField(errors['join-email'])} />
          <Dropdown id="join-language" label="Language" placeholder="Choose a language" options={languages} required value={values.language} onChange={(language) => set({ language })} error={onField(errors['join-language'])} />
          <RadioGroup id="join-format" legend="How do you want to learn?" required value={values.format} onChange={(format) => set({ format })} error={onField(errors['join-format'])}>
            <Radio value="video" label="Video with captions" />
            <Radio value="text" label="Text and pictures" />
            <Radio value="live" label="Live, with a sign language interpreter" />
          </RadioGroup>
          <TextField label="Price" value="Free" readOnly />
          <Checkbox id="join-agree" label="I agree to the rules of the course" checked={values.agree} onChange={(event) => set({ agree: event.target.checked })} error={onField(errors['join-agree'])} />
          <Button htmlType="submit" status="action" trailingIcon="arrow-forward">Next: password</Button>
        </form>
      )}
      {step === 2 && (
        <form noValidate style={{ ...stack, ...narrow }} onSubmit={sendPassword}>
          <TextField
            ref={password}
            label="Password"
            type="password"
            autoComplete="new-password"
            required
            describedBy="join-rules"
            value={values.password}
            onChange={(event) => {
              set({ password: event.target.value })
              setErrors({})
            }}
            error={onField(errors.password)}
          />
          <Requirements
            id="join-rules"
            title="Your password needs"
            items={rules.map(({ label }, index) => ({ label, status: met[index] ? 'met' : errors.password ? 'missing' : 'not-yet' }))}
          />
          <Button htmlType="submit" status="action" loading={sending}>{sending ? 'Joining' : 'Join the course'}</Button>
          <Button type="secondary" status="neutral" leadingIcon="arrow-back" onClick={() => changeStep(1)}>Back to your details</Button>
        </form>
      )}
      {step === 3 && (
        <div style={{ ...stack, ...narrow }}>
          <Alert status="success" title="You joined the course" description={`We sent the link to ${values.email}. This is only an example, so no email was sent.`} />
          <Button
            type="secondary"
            onClick={() => {
              setValues(start)
              changeStep(1)
            }}
          >
            Fill in the form again
          </Button>
        </div>
      )}
    </Section>
  )
}
