import { expect, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Accordion } from './Accordion'
import { AccordionItem } from './AccordionItem'

const meta = preview.meta({
  title: 'Components/Accordion',
  component: Accordion,
  subcomponents: { AccordionItem },
  args: {
    children: [
      <AccordionItem key="what" title="What is wA11y?" defaultOpen>
        <p>An accessibility-first design system for people and AI tools.</p>
      </AccordionItem>,
      <AccordionItem key="free" title="Can I use it for free?">
        <p>Yes. It is open source.</p>
      </AccordionItem>,
      <AccordionItem key="report" title="How do I report a problem?">
        <p>Open an issue on GitHub.</p>
      </AccordionItem>,
    ],
  },
  argTypes: { children: { control: false } },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
})

/** Opening one section keeps the others open. */
export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole('button', { name: 'What is wA11y?' })
    const second = canvas.getByRole('button', { name: 'Can I use it for free?' })
    await expect(canvas.getAllByRole('heading', { level: 3 })).toHaveLength(3)
    await expect(second).toHaveAttribute('aria-expanded', 'false')
    second.focus()
    await userEvent.keyboard('{Enter}')
    await expect(second).toHaveAttribute('aria-expanded', 'true')
    await expect(second).toHaveFocus()
    await expect(first).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard(' ')
    await expect(second).toHaveAttribute('aria-expanded', 'false')
  },
})

export const IconLeft = meta.story({ args: { iconPosition: 'left' } })

export const WithSummary = meta.story({
  args: {
    children: [
      <AccordionItem key="delivery" title="Delivery" summary="Arrives Friday">
        <p>We bring it to your door.</p>
      </AccordionItem>,
      <AccordionItem key="payment" title="Payment" summary="Card ending in 1234">
        <p>You pay when it leaves our store.</p>
      </AccordionItem>,
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Delivery Arrives Friday' })).toBeVisible()
  },
})

/** The search of the browser finds closed text, and opens its section. */
export const FoundBySearch = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const panel = canvasElement.querySelector('[hidden="until-found"]')!
    panel.dispatchEvent(new Event('beforematch', { bubbles: true }))
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Can I use it for free?' })).toHaveAttribute('aria-expanded', 'true'),
    )
  },
})

export const DefaultDark = Default.extend({ globals: { theme: 'dark' } })
