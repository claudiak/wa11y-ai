import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { footerLinks, logo } from '../Navigation/example-links'
import { Footer } from './Footer'

const meta = preview.meta({
  title: 'Components/Page Layout/Footer',
  component: Footer,
  args: { logo, links: footerLinks },
  argTypes: { logo: { control: false } },
})

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('contentinfo')).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Accessibility' })).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
  },
})

export const Mobile = Default.extend({ globals: { viewport: { value: 'mobile1' } } })

export const UserProfile = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Footer {...args} />
        </div>
      ))}
    </div>
  ),
  // A page has one footer. This story shows four only to compare the colors.
  parameters: {
    a11y: {
      config: {
        rules: [
          { id: 'landmark-no-duplicate-contentinfo', enabled: false },
          { id: 'landmark-unique', enabled: false },
        ],
      },
    },
  },
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
