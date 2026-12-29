import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { AiHelper } from './AiHelper'

const poses = ['listening', 'thinking', 'writing', 'ready', 'error'] as const

/**
 * Ally and the pictures of Ally are by Claudia Kich, from wA11y, and use the CC BY 4.0
 * license: give credit when you use them. You can also use your own character with `picture`.
 */
const meta = preview.meta({
  title: 'Components/AI/AI Helper',
  component: AiHelper,
})

/** Screen readers skip the picture, so always write the same thing next to it. */
export const Default = meta.story({
  play: async ({ canvasElement, canvas }) => {
    await expect(canvas.queryByRole('img')).not.toBeInTheDocument()
    await expect(canvasElement.querySelector('img')).toHaveAttribute('alt', '')
  },
})

/** Only the head, for places from 48px to 95px. */
export const Small = meta.story({ args: { size: 'small' } })

/** When the content is on the left. The picture is not mirrored, so the logo on the scarf stays right. */
export const FacingLeft = meta.story({ args: { facing: 'left' } })

/** Only when the AI itself failed, never for a mistake people made. */
export const ErrorPose = meta.story({ args: { pose: 'error' } })

/** Under 48px nobody can see the pose, so it never gets smaller. */
export const NeverTooSmall = meta.story({
  args: { size: 'small', width: 20 },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('img')!.getBoundingClientRect().width).toBe(48)
  },
})

const Poses = () => (
  <div style={{ display: 'grid', gap: 24 }}>
    {(['right', 'left', 'small'] as const).map((row) => (
      <div key={row} style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
        {poses.map((pose) => (
          <div key={pose} style={{ display: 'grid', justifyItems: 'center', gap: 8 }}>
            {row === 'small' ? (
              <AiHelper size="small" width={80} pose={pose} />
            ) : (
              <AiHelper width={160} pose={pose} facing={row} />
            )}
            <span style={{ color: 'var(--wa11y-text-primary)' }}>
              {row === 'small' ? pose : `${pose}-${row}`}
            </span>
          </div>
        ))}
      </div>
    ))}
  </div>
)

/** The names say the pose and the side: `listening-right` is `pose="listening"` with `facing="right"`. The head has only one side. */
export const EveryPose = meta.story({ render: () => <Poses /> })
export const EveryPoseDark = meta.story({ globals: { theme: 'dark' }, render: () => <Poses /> })
