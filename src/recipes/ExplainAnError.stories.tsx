import { useEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { AiSuggestion, type AiSuggestionProps } from '../components/AiSuggestion/AiSuggestion'
import { Alert } from '../components/Alert/Alert'
import { Button } from '../components/Button/Button'
import { TextField } from '../components/TextField/TextField'

const formStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 16,
  justifyItems: 'start',
  maxWidth: 526,
} as const
const wide = { width: '100%' } as const

const countDigits = (text: string) => text.replace(/\D/g, '').length

/** The normal error. It is clear without AI. */
function check(text: string) {
  const digits = countDigits(text)
  if (digits === 0) return 'Error: enter your reference number'
  if (digits !== 9) return `Error: a reference number has 9 digits, and this one has ${digits}`
}

/** An example. In your app this comes from your AI. */
function explain(text: string) {
  const missing = 9 - countDigits(text)
  const amount = Math.abs(missing) === 1 ? 'One digit is' : `${Math.abs(missing)} digits are`
  return `${amount} ${missing > 0 ? 'missing' : 'too many'}. Look at the letter we sent you, copy all 9 digits, then try again.`
}

/** `wait` is how long the AI works, in milliseconds. */
function FindYourRequest({ wait = 1500, fails = false }: { wait?: number; fails?: boolean }) {
  const [number, setNumber] = useState('4821 0937')
  const [error, setError] = useState(() => check('4821 0937'))
  const [found, setFound] = useState(false)
  const [status, setStatus] = useState<AiSuggestionProps['status'] | 'off'>('off')
  const [explanation, setExplanation] = useState('')
  const [willFail, setWillFail] = useState(fails)
  const [announced, setAnnounced] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const isOpen = status !== 'off'

  useEffect(() => {
    if (status !== 'working') return
    const timer = setTimeout(() => {
      setStatus(willFail ? 'error' : 'ready')
      setWillFail(false)
    }, wait)
    return () => clearTimeout(timer)
  }, [status, wait, willFail])

  // Screen readers have it by then. Without this, people would find the explanation twice.
  useEffect(() => {
    if (status !== 'ready') return
    const timer = setTimeout(() => setAnnounced(true), 5000)
    return () => clearTimeout(timer)
  }, [status])

  function ask() {
    setExplanation(explain(number))
    setAnnounced(false)
    setStatus('working')
  }

  return (
    <form
      noValidate
      style={formStyle}
      onSubmit={(event) => {
        event.preventDefault()
        const next = check(number)
        setError(next)
        setFound(!next)
        setStatus('off')
        if (next) field.current?.focus()
      }}
    >
      <h2 style={{ margin: 0 }}>Find your request</h2>
      <div style={wide}>
        <TextField
          ref={field}
          label="Reference number"
          inputMode="numeric"
          autoComplete="off"
          value={number}
          error={error}
          onChange={(event) => {
            setNumber(event.target.value)
            setFound(false)
          }}
        />
      </div>
      {error && (
        <Button type="secondary" onClick={() => (isOpen ? setStatus('off') : ask())}>
          {isOpen ? 'Hide the simpler explanation' : 'Show a simpler explanation'}
        </Button>
      )}
      {isOpen && (
        <div style={wide}>
          <AiSuggestion
            title="In simpler words"
            status={status}
            workingMessage="Looking at the message"
            errorMessage="Error: we could not explain it now. The message under the field says what to do"
            helperText="AI can be wrong. If the two messages are different, follow the one under the field."
            words={{ ready: announced ? '' : explanation }}
            onRetry={ask}
          >
            {explanation}
          </AiSuggestion>
        </div>
      )}
      <Button htmlType="submit">Find my request</Button>
      <Alert status="success" title="We found your request" open={found} onClose={() => setFound(false)} />
    </form>
  )
}

/**
 * Extra help with an error about a rule that is hard to understand. The normal error stays, and
 * it is already clear without AI. If it is not clear, write it better: AI does not repair it.
 * The explanation opens only when people ask, and it says what to do next.
 */
const meta = preview.meta({
  title: 'Recipes/Explain an error in simpler words',
  component: FindYourRequest,
})

/** It says what is wrong and works without AI. */
export const TheNormalErrorComesFirst = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Reference number' })).toHaveAccessibleDescription(
      'Error: a reference number has 9 digits, and this one has 8',
    )
  },
})

/** It opens under the error, and the error stays. Screen readers hear it once. */
export const TheSimplerExplanation = meta.story({
  args: { wait: 100 },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Show a simpler explanation' })
    await userEvent.click(button)
    const help = await canvas.findByRole('group', { name: 'In simpler words' })
    await waitFor(() => expect(help.querySelector('[role=status]')).toHaveTextContent(/^One digit is missing/))
    await expect(canvas.getByRole('textbox')).toHaveValue('4821 0937')
    await expect(canvas.getByRole('textbox')).toHaveAccessibleDescription(/9 digits/)
    await expect(button).toHaveFocus()
    await expect(button).toHaveAccessibleName('Hide the simpler explanation')
  },
})

/** People can still go on, because the normal error is there. */
export const TheAiCouldNotExplainIt = meta.story({
  args: { wait: 100, fails: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show a simpler explanation' }))
    await expect(await canvas.findByText(/^Error: we could not explain it now/)).toBeVisible()
    await expect(canvas.getByRole('textbox')).toHaveAccessibleDescription(/9 digits/)
  },
})

export const Dark = TheSimplerExplanation.extend({ globals: { theme: 'dark', profile: 'logged-in' } })
export const OnAPhone = TheSimplerExplanation.extend({ globals: { viewport: { value: 'mobile1' } } })
