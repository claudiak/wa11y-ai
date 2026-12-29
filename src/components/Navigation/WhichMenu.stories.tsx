import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Footer } from '../PageLayout/Footer'
import { PageLayout } from '../PageLayout/PageLayout'
import { footerLinks, logo, mainLinks, mobileMenu, sidebarItems, tools } from './example-links'
import { FloatingMenu } from './FloatingMenu'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

/**
 * - **From 1024px wide:** the Header shows the main links at the top. The Sidebar sits
 *   next to the content.
 * - **Under 1024px:** the Floating Menu shows the main links at the bottom. The Menu button
 *   in the Header opens the Sidebar.
 * - Pages with no Sidebar have no Menu button.
 */
function ExamplePage() {
  return (
    <div style={{ margin: -24 }}>
      <PageLayout
        title="Which menu?"
        layout="full"
        header={<Header logo={logo} links={mainLinks} tools={tools} menu={mobileMenu} />}
        sidebar={<Sidebar items={sidebarItems} />}
        footer={<Footer logo={logo} links={footerLinks} />}
        floatingMenu={<FloatingMenu links={mainLinks} />}
      >
        <h2>From 1024px wide</h2>
        <p>The Header shows the main links at the top. The Sidebar sits next to the content.</p>
        <h2>Under 1024px</h2>
        <p>
          The Floating Menu shows the main links at the bottom. The Menu button in the Header opens
          the Sidebar.
        </p>
        <h2>No Sidebar</h2>
        <p>Pages with no Sidebar have no Menu button.</p>
      </PageLayout>
    </div>
  )
}

const meta = preview.meta({
  title: 'Components/Navigation/Which menu?',
  component: ExamplePage,
  // Each example is a whole page, so it needs its own frame on the docs page.
  parameters: { docs: { story: { inline: false, height: '640px' } } },
})

/** Make the window wide and narrow to see the menus change. */
export const Page = meta.story({
  play: async ({ canvas }) => {
    // Never two navs with the same name at the same time.
    await expect(canvas.getAllByRole('navigation', { name: 'Main' })).toHaveLength(1)
  },
})
