import { useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { TextField } from '../TextField/TextField'
import { Requirements } from './Requirements'

const meta = preview.meta({
  title: 'Components/Forms/Requirements',
  component: Requirements,
  args: {
    title: 'Your password needs',
    items: [
      { label: '12 characters or more', status: 'not-yet' },
      { label: 'At least 1 number', status: 'not-yet' },
      { label: 'At least 1 special character, such as @ # ! &', status: 'not-yet' },
    ],
  },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
})

export const BeforeTyping = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'Your password needs' })).toBeVisible()
    await expect(canvas.getAllByRole('listitem')[0]).toHaveTextContent('12 characters or more, not met yet')
  },
})

export const EveryStatus = meta.story({
  args: {
    items: [
      { label: '12 characters or more', status: 'met' },
      { label: 'At least 1 number', status: 'not-yet' },
      { label: 'At least 1 special character, such as @ # ! &', status: 'missing' },
    ],
  },
})

export const EveryStatusDark = EveryStatus.extend({ globals: { theme: 'dark' } })

const rules = [/.{12}/, /\d/, /[^\p{L}\d\s]/u]

/** Rules get a check while people type. They are missing only after pressing the button. */
export const WithTextField = meta.story({
  render: function WithTextField(args) {
    const [password, setPassword] = useState('')
    const [sent, setSent] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)
    const met = rules.map((rule) => rule.test(password))
    const error = sent && met.includes(false)
    return (
      <form
        noValidate
        style={{ display: 'grid', gap: 16, justifyItems: 'start' }}
        onSubmit={(event) => {
          event.preventDefault()
          setSent(true)
          if (met.includes(false)) inputRef.current?.focus()
        }}
      >
        <TextField
          ref={inputRef}
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          describedBy="password-rules"
          error={error ? 'Error: add what is missing from the list' : undefined}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            setSent(false)
          }}
        />
        <Requirements
          {...args}
          id="password-rules"
          items={args.items.map(({ label }, i) => ({
            label,
            status: met[i] ? 'met' : error ? 'missing' : 'not-yet',
          }))}
        />
        <Button htmlType="submit">Create account</Button>
      </form>
    )
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(/Password/)
    await expect(input).toHaveAccessibleDescription(/Your password needs.*12 characters or more ?, not met yet/)
    const rule = (index: number) => canvas.getAllByRole('listitem')[index]
    await userEvent.type(input, 'garden7')
    await expect(rule(0)).toHaveTextContent('not met yet')
    await expect(rule(1)).toHaveTextContent('At least 1 number, met')
    await waitFor(() => expect(canvas.getByText('1 of 3 met')).toBeInTheDocument(), { timeout: 2000 })

    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }))
    await expect(rule(0)).toHaveTextContent('12 characters or more, missing')
    await expect(input).toHaveFocus()
    await expect(input).toBeInvalid()
  },
})
