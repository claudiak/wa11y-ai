import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { ChatMessage } from './ChatMessage'

const Hidden = ({ children }: { children: string }) => (
  <span className="wa11y-visually-hidden">{children}</span>
)

const answerActions = (
  <>
    <Button type="secondary">Copy answer<Hidden> about captions</Hidden></Button>
    <Button type="secondary" leadingIcon="refresh">Try again<Hidden>, captions</Hidden></Button>
  </>
)

const meta = preview.meta({
  title: 'Components/AI/Chat Message',
  component: ChatMessage,
  args: { from: 'ai', children: 'Open the video, choose Captions, then Add captions.' },
})

/** The short answer first, then the details. */
export const Answer = meta.story({
  args: {
    details: 'You can write them yourself or upload a file. Read them once before you publish.',
    actions: answerActions,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveAccessibleName('Ally, AI helper said')
    await expect(canvas.getByRole('button', { name: 'Copy answer about captions' })).toBeVisible()
  },
})

/** The bubble fits the text, on the right. */
export const FromYou = meta.story({
  args: { from: 'you', children: 'How do I add a caption to a video?' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveAccessibleName('You said')
  },
})

export const LongMessage = meta.story({
  args: {
    from: 'you',
    children:
      'Can the AI write the captions for me? The video is 20 minutes long, and two people speak in it.\nSome of the names are hard to spell.',
  },
})

/** The question stays, and people can send it again. */
export const NotSent = meta.story({
  args: {
    from: 'you',
    children: 'How do I add a caption to a video?',
    error: 'Error: your question was not sent. Check your connection',
    actions: <Button type="secondary" leadingIcon="refresh">Try again</Button>,
  },
})

/** The words appear as they come. Nothing is announced until the answer is complete. */
export const Writing = meta.story({
  args: { status: 'writing', children: 'Yes. Choose Create captions, and the AI writes a first version. Names and' },
})

export const Stopped = meta.story({
  args: {
    status: 'stopped',
    children: 'Yes. Choose Create captions, and the AI writes a first version.',
    actions: (
      <>
        <Button type="secondary" leadingIcon="arrow-forward">Continue</Button>
        <Button type="secondary" leadingIcon="refresh">Try again</Button>
      </>
    ),
  },
})

export const AiFailed = meta.story({
  args: {
    children: 'Sorry, something went wrong. The answer did not arrive.',
    details: 'This is our mistake, not yours. Your question is still here.',
    actions: <Button type="secondary" leadingIcon="refresh">Try again</Button>,
  },
})

const Conversation = () => (
  <div style={{ display: 'grid', gap: 24, maxWidth: 760, marginInline: 'auto' }}>
    <ChatMessage from="you">How do I add a caption to a video?</ChatMessage>
    <ChatMessage
      from="ai"
      details="You can write them yourself or upload a file. Read them once before you publish."
      actions={answerActions}
    >
      Open the video, choose Captions, then Add captions.
    </ChatMessage>
    <ChatMessage from="you" error="Error: your question was not sent. Check your connection">
      Can the AI write the captions for me? The video is 20 minutes long, and two people speak in it.
    </ChatMessage>
  </div>
)

export const Together = meta.story({ render: () => <Conversation /> })
export const Dark = meta.story({
  globals: { theme: 'dark', profile: 'logged-in' },
  render: () => <Conversation />,
})
export const OnAPhone = meta.story({
  globals: { viewport: { value: 'mobile1' } },
  render: () => <Conversation />,
})
