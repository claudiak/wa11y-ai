import { useEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { AiSuggestion, type AiSuggestionProps } from '../components/AiSuggestion/AiSuggestion'
import { Alert } from '../components/Alert/Alert'
import { Button } from '../components/Button/Button'
import { pictures } from '../components/Card/example-picture'
import { TextArea } from '../components/TextArea/TextArea'

const suggestion = 'Mountains at sunset, with a pale sun behind the highest one.'
const formStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 16,
  justifyItems: 'start',
  maxWidth: 526,
} as const
const wide = { width: '100%' } as const

/** The suggestion is an example. `wait` is how long the AI works, in milliseconds. */
function AddAPicture({ wait = 2500, fails = false }: { wait?: number; fails?: boolean }) {
  const [status, setStatus] = useState<AiSuggestionProps['status'] | 'off'>('off')
  const [willFail, setWillFail] = useState(fails)
  const [text, setText] = useState('')
  const [error, setError] = useState<string>()
  const [saved, setSaved] = useState(false)
  const before = useRef('')
  const field = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (status !== 'working') return
    const timer = setTimeout(() => {
      setStatus(willFail ? 'error' : 'ready')
      setWillFail(false)
    }, wait)
    return () => clearTimeout(timer)
  }, [status, wait, willFail])

  function change(next: string) {
    setText(next)
    setError(undefined)
    setSaved(false)
  }
  function close() {
    setStatus('off')
    field.current?.focus()
  }

  return (
    <form
      noValidate
      style={formStyle}
      onSubmit={(event) => {
        event.preventDefault()
        if (text.trim()) return setSaved(true)
        setError('Error: write what matters in this picture')
        field.current?.focus()
      }}
    >
      <h2 style={{ margin: 0 }}>Add a picture</h2>
      <img
        src={pictures.hills}
        alt={text || 'Your picture, with no alt text yet'}
        style={{ display: 'block', width: '100%', aspectRatio: '478 / 275', objectFit: 'cover', borderRadius: 8 }}
      />
      {/* The button stays, so focus stays on it while the AI works. */}
      <Button type="secondary" onClick={() => status !== 'working' && setStatus('working')}>
        Suggest alt text with AI
      </Button>
      {status !== 'off' && (
        <div style={wide}>
          <AiSuggestion
            title="Suggested alt text"
            status={status}
            workingMessage="Looking at your picture"
            usedMessage="Added to your alt text. You can still change it"
            onStop={close}
            onDecline={close}
            onRetry={() => setStatus('working')}
            onUse={() => {
              before.current = text
              change(suggestion)
              setStatus('used')
              field.current?.focus()
            }}
            onUndo={() => {
              change(before.current)
              setStatus('ready')
            }}
          >
            {suggestion}
          </AiSuggestion>
        </div>
      )}
      <div style={wide}>
        <TextArea
          ref={field}
          label="Alt text"
          helperText="Say what matters in this picture"
          value={text}
          error={error}
          onChange={(event) => change(event.target.value)}
        />
      </div>
      <Button htmlType="submit">Save picture</Button>
      <Alert status="success" title="Your picture is saved" open={saved} onClose={() => setSaved(false)} />
    </form>
  )
}

/**
 * Helps people describe a picture. The AI proposes the words, and people decide. The field works
 * without the AI, the AI starts only when people ask, and nothing goes in the field before they
 * press "Use this text". Pictures that are only decoration need an empty alt text, not this.
 */
const meta = preview.meta({
  title: 'Recipes/Suggest alt text',
  component: AddAPicture,
})

/** The field is there first. The AI is only an offer. */
export const BeforePeopleAsk = meta.story()

/** People can stop it, and they can already write. */
export const TheAiLooksAtThePicture = meta.story({
  args: { wait: 60000 },
  play: async ({ canvas, userEvent }) => {
    const ask = canvas.getByRole('button', { name: 'Suggest alt text with AI' })
    await userEvent.click(ask)
    await expect(canvas.getByText('Looking at your picture')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Stop' })).toBeVisible()
    await expect(ask).toHaveFocus()
  },
})

/** People read it, then use it or write their own. */
export const TheSuggestion = meta.story({
  args: { wait: 100 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Suggest alt text with AI' }))
    await waitFor(() => expect(canvas.getByText(suggestion)).toBeVisible())
    await expect(canvas.getByRole('group', { name: 'Suggested alt text' })).toBeVisible()
    await expect(canvas.getByRole('textbox')).toHaveValue('')
  },
})

/** The words are in the normal field, ready to change. Undo puts back what was there before. */
export const AfterUseThisText = meta.story({
  args: { wait: 100 },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Alt text' })
    await userEvent.click(canvas.getByRole('button', { name: 'Suggest alt text with AI' }))
    await userEvent.click(await canvas.findByRole('button', { name: 'Use this text' }))
    await expect(field).toHaveValue(suggestion)
    await expect(field).toHaveFocus()
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
    await expect(field).toHaveValue('')
    await expect(canvas.getByRole('group', { name: 'Suggested alt text' })).toHaveFocus()
    await userEvent.click(canvas.getByRole('button', { name: 'Use this text' }))
  },
})

export const Dark = TheSuggestion.extend({ globals: { theme: 'dark', profile: 'logged-in' } })
export const OnAPhone = TheSuggestion.extend({ globals: { viewport: { value: 'mobile1' } } })
