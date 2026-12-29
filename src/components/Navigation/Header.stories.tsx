import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { AccountButton } from './AccountButton'
import { logo, mainLinks, mobileMenu, tools } from './example-links'
import { Header } from './Header'
import { LogoLink } from './LogoLink'
import { SkipLink } from './SkipLink'

const meta = preview.meta({
  title: 'Components/Navigation/Header',
  component: Header,
  subcomponents: { AccountButton, LogoLink, SkipLink },
  args: { logo, links: mainLinks, tools, menu: mobileMenu },
  argTypes: {
    logo: { control: false },
    tools: { control: false },
    menu: { control: false },
  },
})

/** Make the window narrow to see it change. */
export const Auto = meta.story()

export const Desktop = meta.story({
  args: { view: 'desktop' },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    const account = canvas.getByRole('button', { name: 'Account menu' })
    account.focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('menuitem', { name: 'Settings' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect(account).toHaveFocus()
  },
})

/** The Menu button opens the Sidebar. The main links are in the Floating Menu. */
export const Mobile = meta.story({
  args: { view: 'mobile' },
  decorators: [(Story) => <div style={{ maxWidth: 375 }}><Story /></div>],
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('navigation')).toBeNull()
    const menu = canvas.getByRole('button', { name: 'Menu, your space' })
    await expect(menu).toHaveAttribute('aria-expanded', 'false')
    menu.focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('navigation', { name: 'Your space' })).toBeVisible()
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('navigation')).toBeNull()
    await expect(menu).toHaveFocus()
  },
})

export const MobileOpen = Mobile.extend({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menu, your space' }))
    await expect(canvas.getByRole('button', { name: 'Close, your space' })).toHaveAttribute('aria-expanded', 'true')
  },
})

/** With no Sidebar on the page, there is no Menu button. */
export const MobileWithoutSidebar = Mobile.extend({
  args: { menu: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).toBeNull()
  },
})

/** The first Tab on a page shows it. */
export const Skip = meta.story({
  name: 'Skip Link',
  render: (args) => (
    <>
      <SkipLink href="#content">Go to content</SkipLink>
      <Header {...args} view="desktop" />
      <main id="content" tabIndex={-1}><p>The content of the page.</p></main>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Go to content' })).toHaveFocus()
  },
})

export const UserProfile = meta.story({
  args: { view: 'desktop' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Header {...args} label={`Main, ${profile}`} />
        </div>
      ))}
    </div>
  ),
  // A page has one header. This story shows four only to compare the colors.
  parameters: {
    a11y: {
      config: {
        rules: [
          { id: 'landmark-no-duplicate-banner', enabled: false },
          { id: 'landmark-unique', enabled: false },
        ],
      },
    },
  },
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
