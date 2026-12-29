import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Tabs } from './Tabs'

const tabs = [
  { id: 'design', label: 'Design', content: <p>Colors, sizes and spacing.</p> },
  { id: 'code', label: 'Code', content: <p>Props and examples.</p> },
  { id: 'accessibility', label: 'Accessibility', content: <p>Keyboard, screen reader and contrast.</p> },
]

const meta = preview.meta({
  title: 'Components/Tabs',
  component: Tabs,
  args: { label: 'Component details', tabs },
})

/** The arrow keys, Home and End move between tabs and select at once. */
export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const design = canvas.getByRole('tab', { name: 'Design' })
    const code = canvas.getByRole('tab', { name: 'Code' })
    const last = canvas.getByRole('tab', { name: 'Accessibility' })
    await userEvent.tab()
    await expect(design).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(code).toHaveFocus()
    await expect(code).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.getByRole('tabpanel', { name: 'Code' })).toBeVisible()
    await userEvent.keyboard('{End}')
    await expect(last).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(design).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('tabpanel', { name: 'Design' })).toHaveFocus()
  },
})

export const WithIcons = meta.story({
  args: {
    label: 'Your space',
    tabs: [
      { ...tabs[0], id: 'files', label: 'Files', icon: 'folder' },
      { ...tabs[1], id: 'favorites', label: 'Favorites', icon: 'favorite' },
      { ...tabs[2], id: 'calendar', label: 'Calendar', icon: 'calendar' },
    ],
  },
})

/** For sections that load slowly. The arrow keys only move, and Enter or Space selects. */
export const WaitForEnter = meta.story({
  args: { activation: 'manual' },
  play: async ({ canvas, userEvent }) => {
    const code = canvas.getByRole('tab', { name: 'Code' })
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    await expect(code).toHaveFocus()
    await expect(code).toHaveAttribute('aria-selected', 'false')
    await userEvent.keyboard('{Enter}')
    await expect(code).toHaveAttribute('aria-selected', 'true')
  },
})

/** The row scrolls, and the selected tab stays in view. */
export const MoreThanFit = meta.story({
  args: {
    defaultSelected: 'month-9',
    tabs: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      .map((label, index) => ({ id: `month-${index + 1}`, label, content: <p>What happened in {label}.</p> })),
  },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
  play: async ({ canvas }) => {
    const row = canvas.getByRole('tablist').getBoundingClientRect()
    const tab = canvas.getByRole('tab', { name: 'September' }).getBoundingClientRect()
    await expect(tab.left).toBeGreaterThanOrEqual(row.left - 1)
    await expect(tab.right).toBeLessThanOrEqual(row.right + 1)
  },
})

export const UserProfile = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Tabs {...args} label={`Component details, ${profile}`} />
        </div>
      ))}
    </div>
  ),
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
