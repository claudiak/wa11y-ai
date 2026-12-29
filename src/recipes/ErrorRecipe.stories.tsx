import { useRef, useState, type SyntheticEvent } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Button } from '../components/Button/Button'
import { ErrorSummary } from '../components/ErrorSummary/ErrorSummary'
import { Radio } from '../components/Radio/Radio'
import { RadioGroup } from '../components/Radio/RadioGroup'
import { TextArea } from '../components/TextArea/TextArea'
import { TextField } from '../components/TextField/TextField'

type Errors = Record<string, string | undefined>

const formStyle = { display: 'grid', gap: 24, maxWidth: 480, justifyItems: 'start' } as const

function checkEmail(value: FormDataEntryValue | null) {
  if (!value) return 'enter your email'
  if (!String(value).includes('@')) return 'add an @, such as name@example.com'
}

/** "enter your email" becomes "Error: enter your email" on the field. */
const onField = (message?: string) => message && `Error: ${message}`
const inSummary = (message: string) => message[0].toUpperCase() + message.slice(1)

function useSend(check: (data: FormData) => Errors) {
  const [errors, setErrors] = useState<Errors>({})
  const [sendCount, setSendCount] = useState(0)
  const [sending, setSending] = useState(false)

  function onSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = Object.entries(check(new FormData(event.currentTarget))).filter(([, m]) => m)
    setErrors(Object.fromEntries(found))
    setSendCount(sendCount + 1)
    if (found.length === 0) {
      setSending(true)
      setTimeout(() => setSending(false), 1000)
    }
    return found.map(([id]) => id)
  }
  return { errors, sendCount, sending, onSubmit }
}

function ShortFormExample() {
  const form = useRef<HTMLFormElement>(null)
  const { errors, sending, onSubmit } = useSend((data) => ({
    'short-email': checkEmail(data.get('email')),
    'short-password':
      String(data.get('password')).length < 12 ? 'use 12 characters or more' : undefined,
  }))
  return (
    <form
      ref={form}
      noValidate
      style={formStyle}
      onSubmit={(event) => {
        const [first] = onSubmit(event)
        if (first) document.getElementById(first)?.focus()
      }}
    >
      <TextField id="short-email" name="email" label="Email" type="email" autoComplete="email" required error={onField(errors['short-email'])} />
      <TextField id="short-password" name="password" label="Password" type="password" autoComplete="new-password" required helperText="Use 12 characters or more" error={onField(errors['short-password'])} />
      <Button htmlType="submit" status="action" loading={sending} resultMessage="Account created">
        {sending ? 'Creating account' : 'Create account'}
      </Button>
    </form>
  )
}

function LongFormExample() {
  const { errors, sendCount, sending, onSubmit } = useSend((data) => ({
    name: data.get('name') ? undefined : 'enter your full name',
    email: checkEmail(data.get('email')),
    contact: data.get('contact') ? undefined : 'choose how we should contact you',
  }))
  return (
    <form noValidate style={formStyle} onSubmit={onSubmit}>
      <ErrorSummary
        sendCount={sendCount}
        errors={Object.entries(errors).map(([fieldId, m]) => ({ fieldId, message: inSummary(m!) }))}
      />
      <TextField id="name" name="name" label="Full name" autoComplete="name" required error={onField(errors.name)} />
      <TextField id="email" name="email" label="Email" type="email" autoComplete="email" required error={onField(errors.email)} />
      <RadioGroup id="contact" name="contact" legend="How should we contact you?" required error={onField(errors.contact)}>
        <Radio value="email" label="Email" />
        <Radio value="phone" label="Phone" />
        <Radio value="text" label="Text message" />
      </RadioGroup>
      <TextArea name="message" label="Message" />
      <Button htmlType="submit" status="action" loading={sending} resultMessage="Message sent">
        {sending ? 'Sending' : 'Send message'}
      </Button>
    </form>
  )
}

const meta = preview.meta({
  title: 'Recipes/Error Recipe',
  component: LongFormExample,
})

/** Up to about five fields. Press the button: focus goes to the first field with an error. */
export const ShortForm = meta.story({
  render: () => <ShortFormExample />,
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByRole('textbox', { name: 'Email' })
    await userEvent.type(email, 'ada.example.com')
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }))
    await expect(email).toHaveFocus()
    await expect(email).toHaveValue('ada.example.com')
    await expect(email).toHaveAccessibleDescription('Error: add an @, such as name@example.com')
  },
})

/** People need to scroll. Focus goes to the Error Summary, and each problem links to its field. */
export const LongForm = meta.story({
  play: async ({ canvas, userEvent }) => {
    const name = canvas.getByRole('textbox', { name: 'Full name' })
    const send = canvas.getByRole('button', { name: 'Send message' })
    await userEvent.type(name, 'Ada Holm')
    await userEvent.click(send)
    await waitFor(() =>
      expect(canvas.getByRole('group', { name: 'There are 2 problems' })).toHaveFocus(),
    )
    await expect(name).toHaveValue('Ada Holm')

    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('textbox', { name: 'Email' })).toHaveFocus()
    await userEvent.keyboard('ada@example.com')

    // Sending again updates the number and moves focus back.
    await userEvent.click(send)
    await waitFor(() =>
      expect(canvas.getByRole('group', { name: 'There is 1 problem' })).toHaveFocus(),
    )
    await userEvent.click(canvas.getByRole('link', { name: 'Choose how we should contact you' }))
    await expect(canvas.getByRole('radio', { name: 'Email' })).toHaveFocus()
    await userEvent.keyboard(' ')
    await userEvent.click(send)
    await expect(canvas.queryByRole('group')).toBeNull()
    await expect(await canvas.findByRole('button', { name: 'Sending' })).toHaveFocus()
  },
})
