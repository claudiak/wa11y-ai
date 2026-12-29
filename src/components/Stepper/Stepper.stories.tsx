import { useRef, useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { Stepper } from './Stepper'

const steps = [
  { label: 'Your details', href: '#details' },
  { label: 'Your files', href: '#files' },
  { label: 'Review', href: '#review' },
  { label: 'Send', href: '#send' },
]

const meta = preview.meta({
  title: 'Components/Stepper',
  component: Stepper,
  args: { steps, current: 2, view: 'horizontal' },
  decorators: [(Story) => <div style={{ maxWidth: 640 }}><Story /></div>],
})

/** Steps that are done are links, so people can go back. The others are plain text. */
export const Horizontal = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Progress' })).toBeVisible()
    const items = canvas.getAllByRole('listitem')
    await expect(items[1]).toHaveAttribute('aria-current', 'step')
    await expect(canvas.getAllByRole('link')).toHaveLength(1)
    await expect(canvas.getByRole('link', { name: /^Your details\s?, Done$/ })).toBeVisible()
  },
})

/** For longer names. */
export const Vertical = meta.story({ args: { view: 'vertical' } })

/** For small screens. With the view on auto, it shows by itself. */
export const Compact = meta.story({
  args: { view: 'compact' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Step 2 of 4')).toBeVisible()
    await expect(canvas.getByText('Next: Review')).toBeVisible()
  },
})

export const NeedsAFix = meta.story({
  args: {
    current: 3,
    steps: [{ ...steps[0], status: 'error' }, ...steps.slice(1)],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: /^Your details\s?, Needs a fix$/ })).toBeVisible()
  },
})

function Form() {
  const [current, setCurrent] = useState(1)
  const heading = useRef<HTMLHeadingElement>(null)
  function goTo(step: number) {
    setCurrent(step)
    heading.current?.focus()
  }
  return (
    <div style={{ display: 'grid', gap: 24, justifyItems: 'start' }}>
      <div style={{ width: '100%' }}>
        <Stepper
          current={current}
          steps={steps.map((step, index) => ({
            ...step,
            onClick: (event) => {
              event.preventDefault()
              goTo(index + 1)
            },
          }))}
        />
      </div>
      <h2 ref={heading} tabIndex={-1} className="wa11y-h3">{steps[current - 1].label}</h2>
      {current < steps.length && <Button onClick={() => goTo(current + 1)}>Continue</Button>}
    </div>
  )
}

/** Press Continue: focus goes to the heading of the new step. */
export const InAForm = meta.story({
  render: () => <Form />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
    await expect(canvas.getByRole('heading', { name: 'Your files' })).toHaveFocus()
  },
})

export const UserProfile = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Stepper {...args} label={`Progress, ${profile}`} />
        </div>
      ))}
    </div>
  ),
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
export const NeedsAFixDark = NeedsAFix.extend({ globals: { theme: 'dark' } })
