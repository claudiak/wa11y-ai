import { useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { AiStatus } from './AiStatus'

const meta = preview.meta({
  title: 'Components/AI/AI Status',
  component: AiStatus,
  args: { status: 'thinking' },
})

export const Thinking = meta.story()
export const Writing = meta.story({ args: { status: 'writing' } })

/** After about 10 seconds, so people know it still works. */
export const TakingLonger = meta.story({ args: { status: 'taking-longer' } })
export const Ready = meta.story({ args: { status: 'ready' } })
export const Stopped = meta.story({ args: { status: 'stopped' } })

/** Say what happened, and that their question is safe. */
export const ErrorStatus = meta.story({ args: { status: 'error' } })

/** In a chat, next to the field. */
export const Small = meta.story({ args: { status: 'writing', size: 'small' } })
export const WithoutPicture = meta.story({ args: { status: 'writing', helper: null } })

/** The same region stays in the page, so screen readers hear each change once. */
export const Changes = meta.story({
  render: function Changes() {
    const steps = ['thinking', 'writing', 'ready'] as const
    const [step, setStep] = useState(0)
    return (
      <div style={{ display: 'grid', justifyItems: 'start', gap: 16 }}>
        <AiStatus status={steps[step]} answer="Open the video, choose Captions, then Add captions." />
        <Button onClick={() => setStep((step + 1) % steps.length)}>Next status</Button>
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    const region = canvas.getByText('Thinking about your question').parentElement!
    const next = canvas.getByRole('button', { name: 'Next status' })
    await expect(region).toHaveAttribute('role', 'status')
    await userEvent.click(next)
    await expect(region).toHaveTextContent('Writing an answer')
    await expect(region).not.toHaveTextContent('Open the video')
    await userEvent.click(next)
    await expect(region).toHaveTextContent('Answer ready')
    await expect(region).toHaveTextContent('Open the video, choose Captions, then Add captions.')
  },
})

const Every = () => (
  <div style={{ display: 'grid', gap: 24 }}>
    {(['waiting', 'thinking', 'writing', 'taking-longer', 'ready', 'stopped', 'error'] as const).map((status) => (
      <AiStatus key={status} status={status} announced={false} />
    ))}
  </div>
)

export const EveryStatus = meta.story({ render: () => <Every /> })
export const Dark = meta.story({ globals: { theme: 'dark' }, render: () => <Every /> })
export const OnAPhone = meta.story({
  globals: { viewport: { value: 'mobile1' } },
  render: () => <Every />,
})
