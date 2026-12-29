import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { Card } from '../Card/Card'
import { FloatingMenu } from '../Navigation/FloatingMenu'
import { Header } from '../Navigation/Header'
import { Sidebar } from '../Navigation/Sidebar'
import { footerLinks, logo, mainLinks, mobileMenu, sidebarItems, tools } from '../Navigation/example-links'
import { TextField } from '../TextField/TextField'
import { Footer } from './Footer'
import { PageLayout } from './PageLayout'

const header = <Header logo={logo} links={mainLinks} tools={tools} />
const headerWithMenu = <Header logo={logo} links={mainLinks} tools={tools} menu={mobileMenu} />
const sidebar = <Sidebar items={sidebarItems} />

const meta = preview.meta({
  title: 'Components/Page Layout/Page Layout',
  component: PageLayout,
  args: {
    header,
    footer: <Footer logo={logo} links={footerLinks} />,
    floatingMenu: <FloatingMenu links={mainLinks} />,
  },
  argTypes: {
    header: { control: false },
    sidebar: { control: false },
    footer: { control: false },
    floatingMenu: { control: false },
    cards: { control: false },
    children: { control: false },
  },
  // Each example is a whole page, so it needs its own frame on the docs page.
  parameters: { docs: { story: { inline: false, height: '640px' } } },
  decorators: [(Story) => <div style={{ margin: -24 }}><Story /></div>],
})

/** For reading. The page has the same width as every other page, with the text in the middle, up to 720px. */
export const OneColumn = meta.story({
  args: {
    title: 'About us',
    children: (
      <>
        <p>
          Long lines are hard to follow, so the text stops at 720px, also on very wide screens.
          On a small screen it uses all the space there is.
        </p>
        <h2>How we work</h2>
        <p>Every page starts with one title. The sections under it use smaller headings, in order.</p>
      </>
    ),
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    // Same page width for the header, the content and the footer, with the text in the middle.
    const [header, body, footer] = ['.wa11y-header-bar', '.wa11y-page-body', '.wa11y-footer'].map((area) => {
      const element = canvasElement.querySelector(area)!
      const { left, right } = element.getBoundingClientRect()
      const { paddingLeft, paddingRight } = getComputedStyle(element)
      return { left: left + parseFloat(paddingLeft), right: right - parseFloat(paddingRight) }
    })
    await expect(header).toEqual(body)
    await expect(footer).toEqual(body)
    const main = canvas.getByRole('main').getBoundingClientRect()
    await expect(main.width).toBeLessThanOrEqual(720)
    await expect(main.left - body.left).toBeCloseTo(body.right - main.right, 0)
    // Tab follows the reading order.
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Go to content' })).toHaveFocus()
    const regions = [...canvasElement.querySelectorAll('header, main, footer')]
    await expect(regions.map((region) => region.localName)).toEqual(['header', 'main', 'footer'])
  },
})

/** For an area with its own links. */
export const WithSidebar = meta.story({
  args: {
    title: 'Your space',
    layout: 'full',
    header: headerWithMenu,
    sidebar,
    children: <p>The content uses the space next to the sidebar.</p>,
  },
})

/** One column of fields in the middle of the page, up to 560px wide. The page width stays the same. */
export const Form = meta.story({
  args: {
    title: 'Contact us',
    layout: 'form',
    children: (
      <form style={{ display: 'grid', gap: 24, justifyItems: 'start' }} noValidate>
        <TextField label="Full name" autoComplete="name" required />
        <TextField label="Email" type="email" autoComplete="email" required />
        <Button htmlType="button" status="action">Send message</Button>
      </form>
    ),
  },
})

/** A short sentence and the main action of the page, next to the title. On phones they go under it. */
export const WithAction = meta.story({
  args: {
    title: 'Your courses',
    description: 'Pick up where you left off.',
    action: <Button leadingIcon="add">Add course</Button>,
    layout: 'full',
    header: headerWithMenu,
    sidebar,
    cardsTitle: 'Continue learning',
    cards: [
      <Card key="memory" title="Memory techniques" description="Learn proven ways to remember more." />,
      <Card key="sea" title="Sea and climate" description="See how oceans shape the weather." />,
    ],
  },
})

/** For cards, tables and charts. */
export const Dashboard = meta.story({
  args: {
    title: 'Dashboard',
    layout: 'full',
    header: headerWithMenu,
    sidebar,
    cards: [
      <Card key="courses" title="12 courses" headingLevel={2} description="2 are new" />,
      <Card key="people" title="25 people" headingLevel={2} description="In your team" />,
      <Card key="hours" title="8 hours" headingLevel={2} description="This week" />,
    ],
    children: (
      <Card>
        <p>A table or a chart goes here.</p>
      </Card>
    ),
  },
})

/** Everything is one column. The main links move to the Floating Menu. */
export const OneColumnMobile = OneColumn.extend({
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('main')).toBeVisible()
  },
})
export const DashboardMobile = Dashboard.extend({ globals: { viewport: { value: 'mobile1' } } })
export const DashboardDark = Dashboard.extend({ globals: { theme: 'dark', profile: 'logged-in' } })
