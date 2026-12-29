import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Checkbox } from './Checkbox'

const meta = preview.meta({
  title: 'Components/Forms/Checkbox',
  component: Checkbox,
  args: { label: 'Email me updates', onChange: fn() },
})

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole('checkbox', { name: 'Email me updates' })
    await userEvent.tab()
    await expect(box).toHaveFocus()
    await expect(getComputedStyle(box).outlineWidth).toBe('3px')
    await userEvent.keyboard(' ')
    await expect(box).toBeChecked()
    await userEvent.click(canvas.getByText('Email me updates'))
    await expect(box).not.toBeChecked()
    await expect(box.closest('label')!.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
  },
})

export const Checked = meta.story({ args: { defaultChecked: true } })

const topics = ['Design', 'Code']

function MixedExample() {
  const [on, setOn] = useState(['Design'])
  return (
    <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
      <legend className="wa11y-label">Topics</legend>
      <Checkbox
        label="All topics"
        checked={on.length === topics.length || (on.length > 0 && 'mixed')}
        onChange={(event) => setOn(event.target.checked ? topics : [])}
      />
      <div style={{ paddingInlineStart: 36 }}>
        {topics.map((topic) => (
          <Checkbox
            key={topic}
            label={topic}
            checked={on.includes(topic)}
            onChange={(event) =>
              setOn(event.target.checked ? [...on, topic] : on.filter((other) => other !== topic))
            }
          />
        ))}
      </div>
    </fieldset>
  )
}

/** The parent is mixed while only some of its children are on. */
export const Mixed = meta.story({
  render: () => <MixedExample />,
  play: async ({ canvas, userEvent }) => {
    const parent = canvas.getByRole('checkbox', { name: 'All topics' })
    await expect(parent).toBePartiallyChecked()
    await userEvent.click(parent)
    await expect(parent).toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: 'Code' })).toBeChecked()
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Design' }))
    await expect(parent).toBePartiallyChecked()
  },
})

export const ErrorState = meta.story({
  name: 'Error',
  args: { label: 'I agree to the terms', error: 'Error: agree to the terms to continue' },
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox', { name: 'I agree to the terms' })
    await expect(box).toBeInvalid()
    await expect(box).toHaveAccessibleDescription('Error: agree to the terms to continue')
  },
})

export const Success = meta.story({ args: { defaultChecked: true, success: 'Saved' } })

/** People can reach it, but pressing it changes nothing. */
export const ReadOnly = meta.story({
  args: { readOnly: true, defaultChecked: true },
  play: async ({ args, canvas, userEvent }) => {
    const box = canvas.getByRole('checkbox')
    await userEvent.tab()
    await expect(box).toHaveFocus()
    await userEvent.keyboard(' ')
    await userEvent.click(canvas.getByText('Email me updates'))
    await expect(box).toBeChecked()
    await expect(args.onChange).not.toHaveBeenCalled()
  },
})

/** For places like a table row. Screen readers still say the label. */
export const HiddenLabel = meta.story({
  args: { label: 'Select invoice 12', hideLabel: true },
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox', { name: 'Select invoice 12' })
    await expect(box.closest('label')!.getBoundingClientRect().width).toBeGreaterThanOrEqual(44)
  },
})

function States() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 8 }}>
      {([false, true, 'mixed'] as const).map((checked) => (
        <div key={String(checked)}>
          <Checkbox label="Default" checked={checked} />
          <Checkbox label="With error" checked={checked} error="Error: say how to fix it" />
          <Checkbox label="With success" checked={checked} success="Done" />
          <Checkbox label="Fixed" checked={checked} readOnly />
        </div>
      ))}
    </div>
  )
}

export const AllStates = meta.story({ render: () => <States /> })
export const AllStatesDark = AllStates.extend({ globals: { theme: 'dark' } })
