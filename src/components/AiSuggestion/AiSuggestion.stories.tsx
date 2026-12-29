import { useEffect, useRef, useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { TextArea } from '../TextArea/TextArea'
import { AiSuggestion } from './AiSuggestion'

const suggestion = 'Mountains at sunset, with a pale sun behind the highest one.'

const meta = preview.meta({
  title: 'Components/AI/AI Suggestion',
  component: AiSuggestion,
  args: {
    title: 'Suggested alt text',
    status: 'ready',
    children: suggestion,
    workingMessage: 'Looking at your picture',
    usedMessage: 'Added to your alt text. You can still change it',
    onUse: fn(),
    onDecline: fn(),
    onUndo: fn(),
    onStop: fn(),
    onRetry: fn(),
  },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
})

export const Working = meta.story({ args: { status: 'working' } })

export const Ready = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('group', { name: 'Suggested alt text' })).toHaveTextContent('AI suggestion')
    await userEvent.click(canvas.getByRole('button', { name: 'Use this text' }))
    await expect(args.onUse).toHaveBeenCalledOnce()
  },
})

export const Used = meta.story({ args: { status: 'used' } })

/** Say how to go on without the AI. */
export const ErrorStatus = meta.story({ args: { status: 'error' } })

/** Extra help to read, with nothing to use. */
export const OnlyToRead = meta.story({
  args: {
    title: 'In simpler words',
    children: 'One digit is missing. Look at the letter we sent you, copy all 9 digits, then try again.',
    helperText: 'AI can be wrong. If the two messages are different, follow the one under the field.',
    onUse: undefined,
    onDecline: undefined,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument()
  },
})

/**
 * People ask for the suggestion, read it, then use it or write their own. The text goes into a
 * normal field, so they can always change it. The answer here is an example, not a real AI.
 */
export const InAForm = meta.story({
  render: function InAForm() {
    const [status, setStatus] = useState<'off' | 'working' | 'ready' | 'used'>('off')
    const [text, setText] = useState('')
    const before = useRef('')
    const field = useRef<HTMLDivElement>(null)
    const focusField = () => field.current?.querySelector('textarea')?.focus()

    useEffect(() => {
      if (status !== 'working') return
      const timer = setTimeout(() => setStatus('ready'), 1500)
      return () => clearTimeout(timer)
    }, [status])

    return (
      <div style={{ display: 'grid', justifyItems: 'start', gap: 24 }}>
        {status === 'off' ? (
          <Button type="secondary" onClick={() => setStatus('working')}>Suggest alt text with AI</Button>
        ) : (
          <div style={{ width: '100%' }}>
            <AiSuggestion
              title="Suggested alt text"
              status={status}
              workingMessage="Looking at your picture"
              usedMessage="Added to your alt text. You can still change it"
              onStop={() => {
                setStatus('off')
                focusField()
              }}
              onUse={() => {
                before.current = text
                setText(suggestion)
                setStatus('used')
                focusField()
              }}
              onDecline={() => {
                setStatus('off')
                focusField()
              }}
              onUndo={() => {
                setText(before.current)
                setStatus('ready')
              }}
            >
              {suggestion}
            </AiSuggestion>
          </div>
        )}
        <div ref={field} style={{ width: '100%' }}>
          <TextArea
            label="Alt text"
            helperText="Say what matters in this picture"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Alt text' })
    await userEvent.type(field, 'A photo')
    await userEvent.click(canvas.getByRole('button', { name: 'Suggest alt text with AI' }))
    await waitFor(() => expect(canvas.getByText('Suggestion ready')).toBeInTheDocument(), { timeout: 5000 })
    await expect(field).toHaveValue('A photo')
    await userEvent.click(canvas.getByRole('button', { name: 'Use this text' }))
    await expect(field).toHaveValue(suggestion)
    await expect(field).toHaveFocus()
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
    await expect(field).toHaveValue('A photo')
    await expect(canvas.getByRole('group', { name: 'Suggested alt text' })).toHaveFocus()
  },
})

const Every = () => (
  <div style={{ display: 'grid', gap: 24 }}>
    {(['working', 'ready', 'used', 'error'] as const).map((status) => (
      <AiSuggestion key={status} title={`Suggested alt text, ${status}`} status={status} workingMessage="Looking at your picture" onUse={fn()} onDecline={fn()} onUndo={fn()} onStop={fn()} onRetry={fn()}>
        {suggestion}
      </AiSuggestion>
    ))}
  </div>
)

export const EveryStatus = meta.story({ render: () => <Every /> })
export const Dark = meta.story({
  globals: { theme: 'dark', profile: 'logged-in' },
  render: () => <Every />,
})
export const OnAPhone = meta.story({
  globals: { viewport: { value: 'mobile1' } },
  render: () => <Every />,
})
