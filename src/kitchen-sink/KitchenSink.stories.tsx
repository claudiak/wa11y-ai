import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import * as everything from '../index'
import { KitchenSink } from './KitchenSink'
import { testList } from './test-list'

/** Parts that are tested together with another component. */
const partOf: Record<string, string> = {
  AccordionItem: 'Accordion',
  AccountButton: 'Header',
  AvatarGroup: 'Avatar',
  AvatarListing: 'Avatar',
  CardHorizontal: 'Card',
  ChipGroup: 'Chip',
  FileItem: 'FileUpload',
  FilterChip: 'Chip',
  LogoLink: 'Logo',
  MenuItem: 'Menu',
  RadioGroup: 'Radio',
  RemovableChip: 'Chip',
  // Only for a page that is a whole chat. See the recipe Ask an AI.
  ChatFooter: 'ChatMessage',
}

const meta = preview.meta({
  title: 'Kitchen Sink',
  component: KitchenSink,
  // One whole page. It has no page of docs, only the examples.
  tags: ['!autodocs'],
  decorators: [(Story) => <div style={{ margin: -24 }}><Story /></div>],
})

export const EveryComponent = meta.story({
  play: async ({ canvas }) => {
    // The list names every component, so a new one can't be forgotten.
    const listed = testList.map(({ name }) => name.replaceAll(' ', '').toLowerCase())
    const missing = Object.keys(everything)
      .filter((name) => /^[A-Z]/.test(name))
      .filter((name) => !listed.includes((partOf[name] ?? name).toLowerCase()))
    await expect(missing).toEqual([])
    // Each link of the list goes to a part of the page.
    for (const { href } of testList) await expect(document.getElementById(href.slice(1))).toBeInTheDocument()

    // One title, and no gaps between the levels.
    const levels = canvas.getAllByRole('heading').map((heading) => Number(heading.localName[1]))
    await expect(levels.filter((level) => level === 1)).toHaveLength(1)
    await expect(levels.every((level, index) => index === 0 || level - levels[index - 1] <= 1)).toBe(true)
  },
})

export const Dark = meta.story({ args: { theme: 'dark', profile: 'logged-in' } })
export const OnAPhone = meta.story({ globals: { viewport: { value: 'mobile1' } } })

/** Every error at once: the form, the password, the invitation and the question. */
export const WithErrors = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Nia Okoro' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Send invitations' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Next: password' }))
    await waitFor(() => expect(canvas.getByRole('group', { name: 'There are 5 problems' })).toHaveFocus())
    await userEvent.click(canvas.getByRole('link', { name: 'Choose a language' }))
    await expect(canvas.getByRole('combobox', { name: /^Language/ })).toHaveFocus()
  },
})
