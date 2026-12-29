import { useRef, useState, type SyntheticEvent } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Alert } from '../components/Alert/Alert'
import { Button } from '../components/Button/Button'
import { Checkbox } from '../components/Checkbox/Checkbox'
import { Link } from '../components/Link/Link'
import { Requirements } from '../components/Requirements/Requirements'
import { TextField } from '../components/TextField/TextField'

const formStyle = { display: 'grid', gap: 16, maxWidth: 526 } as const
const startStyle = { display: 'flex', flexWrap: 'wrap', gap: 12 } as const

function checkEmail(email: string) {
  if (!email) return 'Error: enter your email'
  if (!email.includes('@')) return 'Error: add an @, such as name@example.com'
}

/** `accepts` stands in for your server. */
function SignInExample({ accepts = true }: { accepts?: boolean }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showsPassword, setShowsPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [busy, setBusy] = useState<'sign-in' | 'link'>()
  const [failedCount, setFailedCount] = useState(0)
  const [hasFailed, setHasFailed] = useState(false)
  const [linkSent, setLinkSent] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  function start(action: 'sign-in' | 'link', found: typeof errors) {
    setErrors(found)
    setHasFailed(false)
    setLinkSent(false)
    if (found.email) return emailRef.current?.focus()
    if (found.password) return passwordRef.current?.focus()
    setBusy(action)
    setTimeout(() => {
      setBusy(undefined)
      if (action === 'link') return setLinkSent(true)
      if (accepts) return
      setHasFailed(true)
      setFailedCount((count) => count + 1)
    }, 1000)
  }

  function signIn(event: SyntheticEvent) {
    event.preventDefault()
    if (busy) return
    start('sign-in', {
      email: checkEmail(email),
      password: password ? undefined : 'Error: enter your password',
    })
  }

  return (
    <form noValidate style={formStyle} onSubmit={signIn}>
      {hasFailed && (
        <Alert
          sendCount={failedCount}
          status="destructive"
          title="The email and password don't match"
          description="Check both and try again, or reset your password."
        />
      )}
      {/* The same words for every email, so strangers can't find out who has an account. */}
      <Alert
        open={linkSent}
        status="success"
        title="If this email has an account, we sent a link"
        description="Open it to sign in without a password."
        onClose={() => setLinkSent(false)}
      />
      <TextField
        ref={emailRef}
        label="Email"
        type="email"
        autoComplete="username"
        helperText="Such as name@example.com"
        error={errors.email}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <TextField
        ref={passwordRef}
        label="Password"
        type={showsPassword ? 'text' : 'password'}
        autoComplete="current-password"
        error={errors.password}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <div>
        <Checkbox
          label="Show password"
          checked={showsPassword}
          onChange={() => setShowsPassword(!showsPassword)}
        />
      </div>
      <div>
        <Link type="standalone" href="#reset">Reset your password</Link>
      </div>
      <div style={startStyle}>
        <Button htmlType="submit" loading={busy === 'sign-in'} resultMessage={hasFailed ? '' : 'You are signed in'}>
          {busy === 'sign-in' ? 'Signing in' : 'Sign in'}
        </Button>
        <Button type="secondary" loading={busy === 'link'} onClick={() => !busy && start('link', { email: checkEmail(email) })}>
          {busy === 'link' ? 'Sending a link' : 'Email me a link'}
        </Button>
      </div>
    </form>
  )
}

const rules = [
  { label: '12 characters or more', test: /.{12}/, fix: 'use 12 characters or more' },
  { label: 'At least 1 number', test: /\d/, fix: 'add at least 1 number' },
  {
    label: 'At least 1 special character, such as @ # ! &',
    test: /[^\p{L}\d\s]/u,
    fix: 'add at least 1 special character',
  },
]

function CreatePasswordExample() {
  const [password, setPassword] = useState('')
  const [showsPassword, setShowsPassword] = useState(false)
  const [checked, setChecked] = useState(false)
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const missing = rules.filter((rule) => !rule.test.test(password))
  const hasError = checked && missing.length > 0

  return (
    <form
      noValidate
      style={formStyle}
      onSubmit={(event) => {
        event.preventDefault()
        if (busy) return
        setChecked(true)
        if (missing.length > 0) return inputRef.current?.focus()
        setBusy(true)
        setTimeout(() => setBusy(false), 1000)
      }}
    >
      <Requirements
        id="password-rules"
        title="Your password needs"
        items={rules.map((rule) => ({
          label: rule.label,
          status: rule.test.test(password) ? 'met' : hasError ? 'missing' : 'not-yet',
        }))}
      />
      <TextField
        ref={inputRef}
        label="New password"
        type={showsPassword ? 'text' : 'password'}
        autoComplete="new-password"
        describedBy="password-rules"
        error={hasError ? `Error: ${missing.map((rule) => rule.fix).join(', and ')}` : undefined}
        value={password}
        onChange={(event) => {
          setPassword(event.target.value)
          // The message goes away while people fix it. Pressing the button checks again.
          setChecked(false)
        }}
      />
      <div>
        <Checkbox
          label="Show password"
          checked={showsPassword}
          onChange={() => setShowsPassword(!showsPassword)}
        />
      </div>
      <div>
        <Button htmlType="submit" loading={busy} resultMessage="Password created">
          {busy ? 'Creating password' : 'Create password'}
        </Button>
      </div>
    </form>
  )
}

const meta = preview.meta({
  title: 'Recipes/Sign in',
  component: SignInExample,
  argTypes: { accepts: { table: { disable: true } } },
})

/**
 * Email and password are on the same page, so password managers can fill in both.
 * People can paste, see what they typed, or ask for a link and use no password.
 */
export const SignIn = meta.story({
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByRole('textbox', { name: 'Email' })
    const password = canvas.getByLabelText('Password')
    await expect(email).toHaveAttribute('autocomplete', 'username')
    await expect(password).toHaveAttribute('autocomplete', 'current-password')

    // Tab follows what people see.
    await userEvent.click(email)
    for (const next of [
      password,
      canvas.getByRole('checkbox', { name: 'Show password' }),
      canvas.getByRole('link', { name: 'Reset your password' }),
      canvas.getByRole('button', { name: 'Sign in' }),
      canvas.getByRole('button', { name: 'Email me a link' }),
    ]) {
      await userEvent.tab()
      await expect(next).toHaveFocus()
    }
  },
})

/** Press Enter in a field to send. The button stays on, and says that it is working. */
export const Sending = meta.story({
  play: async ({ canvas, userEvent }) => {
    const password = canvas.getByLabelText('Password')
    await userEvent.type(canvas.getByRole('textbox', { name: 'Email' }), 'ada@example.com')
    await userEvent.type(password, 'garden-gate-42')

    const show = canvas.getByRole('checkbox', { name: 'Show password' })
    await userEvent.click(show)
    await expect(password).toHaveAttribute('type', 'text')
    await expect(show).toHaveFocus()
    await userEvent.click(show)

    await userEvent.type(password, '{Enter}')
    await expect(await canvas.findByRole('button', { name: 'Signing in' })).toBeVisible()
    await waitFor(() => expect(canvas.getByText('You are signed in')).toHaveRole('status'), { timeout: 3000 })
  },
})

/**
 * One message for both fields, and it gets focus. It never says which one is wrong,
 * because that tells strangers who has an account. Nothing is cleared.
 */
export const WrongDetails = meta.story({
  args: { accepts: false },
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByRole('textbox', { name: 'Email' })
    const password = canvas.getByLabelText('Password')
    const alert = () => canvas.findByRole('group', { name: "The email and password don't match" }, { timeout: 3000 })
    await userEvent.type(email, 'ada@example.com')
    await userEvent.type(password, 'garden-gate')
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }))
    await waitFor(async () => expect(await alert()).toHaveFocus(), { timeout: 5000 })
    await expect(await alert()).toHaveAccessibleDescription('Check both and try again, or reset your password.')
    await expect(email).toHaveValue('ada@example.com')
    await expect(password).toHaveValue('garden-gate')
    await expect(email).toBeValid()
    await expect(password).toBeValid()
    await userEvent.tab()
    await expect(email).toHaveFocus()

    // A second wrong try is heard too.
    await userEvent.keyboard('{Enter}')
    await expect(canvas.queryByRole('group')).toBeNull()
    await waitFor(async () => expect(await alert()).toHaveFocus(), { timeout: 5000 })
  },
})

export const WrongDetailsDark = WrongDetails.extend({ globals: { theme: 'dark' } })

/** A message about one field goes under that field, and the field gets focus. */
export const EmptyPassword = meta.story({
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByRole('textbox', { name: 'Email' })
    const password = canvas.getByLabelText('Password')
    await userEvent.type(email, 'ada.example.com{Enter}')
    await expect(email).toHaveFocus()
    await expect(email).toHaveAccessibleDescription(/^Error: add an @, such as name@example\.com/)
    await userEvent.clear(email)
    await userEvent.type(email, 'ada@example.com{Enter}')
    await expect(password).toHaveFocus()
    await expect(password).toBeInvalid()
    await expect(password).toHaveAccessibleDescription('Error: enter your password')
    await expect(email).toBeValid()
  },
})

/** The answer is always the same, also when the email has no account. Use it for resetting a password too. */
export const LinkByEmail = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Email' }), 'ada@example.com')
    const button = canvas.getByRole('button', { name: 'Email me a link' })
    await userEvent.click(button)
    const message = await canvas.findByText('If this email has an account, we sent a link', undefined, { timeout: 3000 })
    await expect(message.closest('[role="status"]')).toBeVisible()
    await expect(button).toHaveFocus()
  },
})

/** For a new account or a reset. The rules show before people type, and each one gets a check when it is met. */
export const CreateAPassword = meta.story({
  render: () => <CreatePasswordExample />,
  play: async ({ canvas, userEvent }) => {
    const password = canvas.getByLabelText('New password')
    await expect(password).toHaveAttribute('autocomplete', 'new-password')
    await expect(password).toHaveAccessibleDescription(/Your password needs.*12 characters or more/)
    await userEvent.type(password, 'garden7!')
    const [length, number] = canvas.getAllByRole('listitem')
    await expect(length).toHaveTextContent('12 characters or more, not met yet')
    await expect(number).toHaveTextContent('At least 1 number, met')
    await waitFor(() => expect(canvas.getByText('2 of 3 met')).toHaveRole('status'), { timeout: 2000 })
  },
})

/** Press the button too early: the field says what to fix and gets focus. What people typed stays. */
export const CreateAPasswordWithARuleMissing = meta.story({
  render: () => <CreatePasswordExample />,
  play: async ({ canvas, userEvent }) => {
    const password = canvas.getByLabelText('New password')
    await userEvent.type(password, 'garden7!')
    await userEvent.click(canvas.getByRole('button', { name: 'Create password' }))
    await expect(password).toHaveFocus()
    await expect(password).toHaveValue('garden7!')
    await expect(password).toHaveAccessibleDescription(/^Error: use 12 characters or more/)
    await expect(canvas.getAllByRole('listitem')[0]).toHaveTextContent('12 characters or more, missing')
  },
})
