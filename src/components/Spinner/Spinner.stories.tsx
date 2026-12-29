import { useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { Spinner } from './Spinner'

const meta = preview.meta({
  title: 'Components/Spinner',
  component: Spinner,
  args: { label: 'Loading your files' },
})

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading your files')
  },
})

/** Inside a component. */
export const Small = meta.story({ args: { size: 'small' } })

/** In the middle of an empty area. */
export const Large = meta.story({
  args: { size: 'large' },
  decorators: [(Story) => <div style={{ display: 'grid', placeItems: 'center', minHeight: 200 }}><Story /></div>],
})

export const UserProfile = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Spinner {...args} label={`Loading (${profile})`} />
        </div>
      ))}
    </div>
  ),
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })

/** Screen readers hear when loading starts and when it ends. Focus does not move. */
export const LoadingAndResult = meta.story({
  render: function LoadingAndResult(args) {
    const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle')
    return (
      <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
        <Button
          type="secondary"
          onClick={() => {
            setState('loading')
            setTimeout(() => setState('done'), 1000)
          }}
        >
          Show my files
        </Button>
        <Spinner
          {...args}
          loading={state === 'loading'}
          resultMessage={state === 'done' ? 'Files loaded' : ''}
        />
      </div>
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const button = canvas.getByRole('button')
    await userEvent.click(button)
    await expect(canvas.getByText('Loading your files')).toBeVisible()
    await waitFor(() => expect(canvas.getByText('Files loaded')).toBeInTheDocument(), { timeout: 2000 })
    await expect(canvasElement.querySelector('.wa11y-spinner')).toBeNull()
    await expect(button).toHaveFocus()
  },
})
