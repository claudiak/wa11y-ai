import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Badge } from './Badge'

const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
  args: { children: 'Paid', status: 'success' },
})

const examples = [
  ['user-profile', 'Member'],
  ['info', 'In review'],
  ['success', 'Paid'],
  ['warning', 'Due soon'],
  ['destructive', 'Overdue'],
  ['neutral', 'Draft'],
] as const

export const Subtle = meta.story({
  play: async ({ canvas, userEvent }) => {
    const badge = canvas.getByText('Paid').parentElement!
    await expect(badge.querySelector('svg')).toBeInTheDocument()
    await userEvent.tab()
    await expect(badge.contains(document.activeElement)).toBe(false)
  },
})

/** Only for the one thing that needs attention. */
export const Solid = meta.story({ args: { type: 'solid', status: 'destructive', children: '3 new messages' } })
export const Small = meta.story({ args: { size: 'small' } })
export const WithoutStatusIcon = meta.story({ args: { statusIcon: false } })
export const LeadingIcon = meta.story({ args: { status: 'neutral', leadingIcon: 'mail', children: 'Email' } })

export const EveryStatus = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['subtle', 'solid'] as const).map((type) =>
        (['default', 'small'] as const).map((size) => (
          <div key={type + size} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            {examples.map(([status, label]) => (
              <Badge key={status} status={status} type={type} size={size}>{label}</Badge>
            ))}
          </div>
        )),
      )}
    </div>
  ),
})

export const EveryStatusDark = EveryStatus.extend({ globals: { theme: 'dark' } })
