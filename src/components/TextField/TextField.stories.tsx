import { useRef, useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { TextField } from './TextField'

const meta = preview.meta({
  title: 'Components/Forms/Text Field',
  component: TextField,
  args: {
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    helperText: 'We only use this to reply to you',
  },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
})

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Email' })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(getComputedStyle(input).outlineWidth).toBe('3px')
    await userEvent.keyboard('sam@example.com')
    await expect(input).toHaveValue('sam@example.com')
    await expect(input).toHaveAccessibleDescription('We only use this to reply to you')
    await expect(input.getBoundingClientRect().height).toBeGreaterThanOrEqual(48)
  },
})

export const Placeholder = meta.story({ args: { placeholder: 'name@example.com' } })

export const Required = meta.story({
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Email' })).toBeRequired()
    await expect(canvas.getByText('(required)')).toBeVisible()
  },
})

export const LeadingIcon = meta.story({ args: { leadingIcon: 'mail' } })

export const ErrorState = meta.story({
  name: 'Error',
  args: { defaultValue: 'sam@', error: 'Error: add the part after the @' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Email' })
    await expect(input).toBeInvalid()
    await expect(input).toHaveAccessibleDescription(
      'Error: add the part after the @ We only use this to reply to you',
    )
  },
})

export const ErrorDark = ErrorState.extend({ name: 'Error, dark', globals: { theme: 'dark' } })

/** People can reach and copy the text, but not change it. */
export const ReadOnly = meta.story({
  args: { readOnly: true, defaultValue: 'sam@example.com' },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Email' })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await userEvent.keyboard('x')
    await expect(input).toHaveValue('sam@example.com')
  },
})

function FormExample() {
  const [error, setError] = useState<string>()
  const input = useRef<HTMLInputElement>(null)
  return (
    <form
      noValidate
      style={{ display: 'grid', gap: 24, justifyItems: 'start' }}
      onSubmit={(event) => {
        event.preventDefault()
        const missing = !input.current?.value
        setError(missing ? 'Error: enter your email' : undefined)
        if (missing) input.current?.focus()
      }}
    >
      <TextField ref={input} label="Email" type="email" autoComplete="email" required error={error} />
      <Button htmlType="submit" status="action">Send</Button>
    </form>
  )
}

/** The button stays on. Press Send with an empty field: focus moves to the error. */
export const ErrorAfterSend = meta.story({
  render: () => <FormExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    const input = canvas.getByRole('textbox', { name: 'Email' })
    await expect(input).toHaveFocus()
    await expect(input).toHaveAccessibleDescription('Error: enter your email')
    await userEvent.keyboard('sam@example.com{Enter}')
    await expect(input).toBeValid()
  },
})

function SearchExample({ start = '' }: { start?: string }) {
  const [value, setValue] = useState(start)
  return (
    <TextField
      label="Search people"
      type="search"
      leadingIcon="search"
      helperText="Type a name"
      autoComplete="off"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onClear={() => setValue('')}
    />
  )
}

/** The x shows only while there is text. It is the next stop after the field, and gives focus back to it. */
export const Search = meta.story({
  render: () => <SearchExample />,
  play: async ({ canvas, userEvent }) => {
    const search = canvas.getByRole('searchbox', { name: 'Search people' })
    await expect(canvas.queryByRole('button')).toBeNull()
    await userEvent.type(search, 'Ada')
    const { width, height } = canvas.getByRole('button', { name: 'Clear search' }).getBoundingClientRect()
    await expect(Math.min(width, height)).toBeGreaterThanOrEqual(44)
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Clear search' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(search).toHaveFocus()
    await expect(search).toHaveValue('')
    await expect(canvas.queryByRole('button')).toBeNull()
    await userEvent.keyboard('Ada')
  },
})

/** Long text stops before the x. */
export const SearchWithLongText = meta.story({
  render: () => <SearchExample start="Everyone in the research team in Montreal" />,
})

export const SearchDark = Search.extend({ globals: { theme: 'dark' } })
