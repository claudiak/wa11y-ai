import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Header } from '../components/Navigation/Header'
import { footerLinks, logo, mainLinks, mobileMenuWithMainLinks, tools } from '../components/Navigation/example-links'
import { Footer } from '../components/PageLayout/Footer'
import { PageLayout } from '../components/PageLayout/PageLayout'
import { ExampleChat } from '../recipes/ExampleChat'
import { useExampleChat, type ExampleMessage } from '../recipes/use-example-chat'

const answer = {
  text: 'Yes. Choose Create captions, and the AI writes a first version. Names and numbers can be wrong, so check them.',
  details: 'A video of 20 minutes takes about 2 minutes. You can change every line before you publish.',
}

const messages: ExampleMessage[] = [
  { id: 1, from: 'you', text: 'How do I add a caption to a video?' },
  {
    id: 2,
    from: 'ai',
    text: 'Open the video, choose Captions, then Add captions.',
    details: 'You can write them yourself or upload a file. Read them once before you publish.',
  },
  {
    id: 3,
    from: 'you',
    text: 'Can the AI write the captions for me? The video is 20 minutes long, and two people speak in it.',
  },
  { id: 4, from: 'ai', ...answer },
]

/** The answers are an example. In your app they come from your AI. */
function ChatWithAllyPage() {
  const chat = useExampleChat({ first: messages, answer })
  return (
    <PageLayout
      title="Ask Ally"
      description="Ally is an AI, not a person. It can be wrong, so check important things."
      header={
        <Header
          logo={logo}
          links={mainLinks.map((link) => ({ ...link, current: false }))}
          tools={tools}
          menu={mobileMenuWithMainLinks}
          menuName="main links and your space"
        />
      }
      footer={<Footer logo={logo} links={footerLinks} />}
    >
      <ExampleChat chat={chat} />
    </PageLayout>
  )
}

/**
 * A whole page for a chat with an AI. The field stays at the bottom of the screen while messages
 * scroll above it, and the footer comes after it. There is one Ally on the page.
 *
 * On small screens there is no Floating Menu, because it would cover the field. The main links,
 * such as Home and Contact, are in the Menu of the Header.
 */
const meta = preview.meta({
  title: 'Templates/Chat with Ally',
  component: ChatWithAllyPage,
  parameters: { docs: { story: { inline: false, height: '720px' } } },
  decorators: [(Story) => <div style={{ margin: -24 }}><Story /></div>],
})

export const Public = meta.story({
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    await expect(canvas.getAllByRole('heading', { level: 2 })).toHaveLength(4)
    // One Ally for the whole page. The small and the big picture never show together.
    const shown = [...canvasElement.querySelectorAll('.wa11y-ai-helper')].filter((picture) => picture.checkVisibility())
    await expect(shown).toHaveLength(1)
  },
})

export const LoggedInDark = meta.story({ globals: { profile: 'logged-in', theme: 'dark' } })
export const PublicMobile = meta.story({ globals: { viewport: { value: 'mobile1' } } })
export const LoggedInMobileDark = meta.story({
  globals: { profile: 'logged-in', theme: 'dark', viewport: { value: 'mobile1' } },
})

/** Send a question. The page follows the answer, and focus stays in the field. */
export const AskAQuestion = meta.story({
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Ask a question' })
    await userEvent.type(field, 'Can I change them later?{Enter}')
    await waitFor(() => expect(canvas.getByText('Answer ready')).toBeInTheDocument(), { timeout: 15000 })
    await expect(canvas.getAllByRole('heading', { level: 2 })).toHaveLength(6)
    await expect(field).toHaveFocus()
  },
})
