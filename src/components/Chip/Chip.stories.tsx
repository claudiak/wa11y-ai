import { useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import { ChipGroup } from './ChipGroup'
import { FilterChip } from './FilterChip'
import { RemovableChip } from './RemovableChip'

const topics = { Design: 12, Research: 5, Writing: 8, Code: 9 }

function TopicFilter() {
  const [chosen, setChosen] = useState<string[]>(['Design'])
  const count = Object.entries(topics)
    .filter(([topic]) => chosen.length === 0 || chosen.includes(topic))
    .reduce((sum, [, amount]) => sum + amount, 0)

  return (
    <ChipGroup label="Filter by topic" message={`${count} results`}>
      {Object.keys(topics).map((topic) => (
        <FilterChip
          key={topic}
          pressed={chosen.includes(topic)}
          onChange={(on) => setChosen(on ? [...chosen, topic] : chosen.filter((item) => item !== topic))}
        >
          {topic}
        </FilterChip>
      ))}
    </ChipGroup>
  )
}

const countries = ['Brazil', 'Ireland', 'Japan']

function CountryList() {
  const [chosen, setChosen] = useState(countries)

  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 16 }}>
      <ChipGroup label="Countries you chose" message={`${chosen.length} chosen`}>
        {chosen.map((country) => (
          <RemovableChip key={country} onRemove={() => setChosen(chosen.filter((item) => item !== country))}>
            {country}
          </RemovableChip>
        ))}
      </ChipGroup>
      <Button type="secondary" onClick={() => setChosen(countries)}>Add them back</Button>
    </div>
  )
}

const meta = preview.meta({
  title: 'Components/Chip',
  component: FilterChip,
  subcomponents: { RemovableChip, ChipGroup },
})

/** Turns on and off. A check mark shows it is on, not only the color. */
export const Filter = meta.story({
  render: () => <TopicFilter />,
  play: async ({ canvas, userEvent }) => {
    const chip = canvas.getByRole('button', { name: 'Research' })
    await expect(chip).toHaveAttribute('aria-pressed', 'false')
    await expect(chip.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    chip.focus()
    await userEvent.keyboard(' ')
    await expect(chip).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByRole('status')).toHaveTextContent('17 results')
    await userEvent.keyboard('{Enter}')
    await expect(chip).toHaveAttribute('aria-pressed', 'false')
  },
})

/** After removing one, focus moves to the next chip, or to the label when none are left. */
export const Removable = meta.story({
  render: () => <CountryList />,
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Remove Ireland' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: 'Remove Japan' })).toHaveFocus()
    await expect(canvas.getByText('2 chosen')).toHaveRole('status')
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: 'Remove Brazil' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByText('Countries you chose')).toHaveFocus()
    await userEvent.click(canvas.getByRole('button', { name: 'Add them back' }))
  },
})

/** A badge describes something. A chip does something. */
export const BadgeOrChip = meta.story({
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <Badge status="success">Paid</Badge>
      <FilterChip pressed onChange={() => {}}>Paid</FilterChip>
    </div>
  ),
})

export const UserProfile = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 8 }}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile} style={{ display: 'flex', flexWrap: 'wrap', gap: '0 8px' }}>
          <FilterChip pressed={false} onChange={() => {}}>Off</FilterChip>
          <FilterChip pressed onChange={() => {}}>On</FilterChip>
          <RemovableChip onRemove={() => {}}>{profile}</RemovableChip>
        </div>
      ))}
    </div>
  ),
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
