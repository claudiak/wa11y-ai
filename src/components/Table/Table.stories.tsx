import { useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { AvatarListing } from '../Avatar/AvatarListing'
import { photos } from '../Avatar/example-photo'
import { Badge } from '../Badge/Badge'
import { IconButton } from '../IconButton/IconButton'
import { Table, type TableColumn, type TableProps, type TableSort } from './Table'

interface Person {
  name: string
  role: string
  photo: string
  status: 'Active' | 'Invited' | 'Expired'
  joined: string
}

const people: Person[] = [
  { name: 'Ada Holm', role: 'Designer', photo: photos.ada, status: 'Active', joined: '2026-07-18' },
  { name: 'Elio Baptiste', role: 'Developer', photo: photos.elio, status: 'Invited', joined: '2026-08-02' },
  { name: 'Luna Prado', role: 'Researcher', photo: photos.luna, status: 'Active', joined: '2026-08-09' },
  { name: 'Ren Tanaka', role: 'Writer', photo: photos.ren, status: 'Expired', joined: '2026-06-05' },
]

const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })

const columns: TableColumn<Person>[] = [
  {
    key: 'name',
    label: 'Name',
    sortable: true,
    sortText: { ascending: 'A to Z', descending: 'Z to A' },
    render: ({ name, role, photo }) => <AvatarListing name={name} description={role} photo={photo} size={32} />,
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    sortText: { ascending: 'A to Z', descending: 'Z to A' },
    // Ordinary statuses are plain text. A badge is for the ones that need attention.
    render: ({ status }) =>
      status === 'Active' ? status : <Badge status={status === 'Invited' ? 'info' : 'warning'}>{status}</Badge>,
  },
  {
    key: 'joined',
    label: 'Joined',
    sortable: true,
    sortText: { ascending: 'oldest first', descending: 'newest first' },
    render: ({ joined }) => date.format(new Date(joined)),
  },
  {
    key: 'actions',
    label: 'Actions',
    render: ({ name }) => (
      <span style={{ display: 'inline-flex', gap: 4 }}>
        <IconButton icon="edit" type="ghost" aria-label={`Edit ${name}`} />
        <IconButton icon="delete" type="ghost" aria-label={`Delete ${name}`} />
      </span>
    ),
  },
]

function Team({ view, startSelected = [] }: { view?: TableProps<Person>['view']; startSelected?: string[] }) {
  const [sort, setSort] = useState<TableSort>({ key: 'name', direction: 'ascending' })
  const [selected, setSelected] = useState(startSelected)
  const key = sort.key as 'name' | 'status' | 'joined'
  const rows = [...people].sort(
    (a, b) => a[key].localeCompare(b[key]) * (sort.direction === 'ascending' ? 1 : -1),
  )
  return (
    <Table
      caption="People in your team"
      view={view}
      columns={columns}
      rows={rows}
      getRowId={(person) => person.name}
      sort={sort}
      onSortChange={setSort}
      selection={{
        selected,
        onChange: setSelected,
        getLabel: (person) => `Select ${person.name}`,
        allLabel: 'Select all people',
      }}
    />
  )
}

const meta = preview.meta({
  title: 'Components/Table',
  component: Table,
})

/** On small screens each row becomes a block by itself. */
export const Default = meta.story({ render: () => <Team startSelected={['Luna Prado']} /> })

/** Press a column name to sort by it. Screen readers hear the new order. */
export const Sorting = meta.story({
  render: () => <Team view="table" />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('table', { name: 'People in your team' })).toBeVisible()
    const name = canvas.getByRole('columnheader', { name: 'Name' })
    const joined = canvas.getByRole('columnheader', { name: 'Joined' })
    await expect(name).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(canvas.getByRole('button', { name: 'Joined' }))
    await expect(joined).toHaveAttribute('aria-sort', 'ascending')
    await expect(name).not.toHaveAttribute('aria-sort')
    await expect(canvas.getByText('Sorted by Joined, oldest first')).toHaveRole('status')
    await expect(canvas.getAllByRole('rowheader')[0]).toHaveTextContent('Ren Tanaka')
    await userEvent.click(canvas.getByRole('button', { name: 'Joined' }))
    await expect(joined).toHaveAttribute('aria-sort', 'descending')
  },
})

export const Selecting = meta.story({
  render: () => <Team view="table" />,
  play: async ({ canvas, userEvent }) => {
    const all = canvas.getByRole('checkbox', { name: 'Select all people' })
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Ada Holm' }))
    await expect(all).toBePartiallyChecked()
    await userEvent.click(all)
    await expect(canvas.getByRole('checkbox', { name: 'Select Ren Tanaka' })).toBeChecked()
    await userEvent.click(all)
    await expect(canvas.getByRole('checkbox', { name: 'Select Ada Holm' })).not.toBeChecked()
  },
})

/** The table looks at its own space, not at the window. Here it is in a narrow column. */
export const NarrowColumn = meta.story({
  render: () => <Team />,
  decorators: [(Story) => <div style={{ maxWidth: 400 }}><Story /></div>],
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('list', { name: 'People in your team' })).toBeVisible()
    await expect(canvas.queryByRole('table')).toBeNull()
  },
})

/** Each value keeps the name of its column. */
export const Stacked = meta.story({
  render: () => <Team view="stacked" startSelected={['Elio Baptiste']} />,
  decorators: [(Story) => <div style={{ maxWidth: 343 }}><Story /></div>],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'People in your team' })).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4)
  },
})

/** Without checkboxes, sorting or buttons. */
export const Simple = meta.story({
  render: () => (
    <Table
      caption="Opening hours"
      view="table"
      columns={[
        { key: 'day', label: 'Day', render: (row) => row.day },
        { key: 'hours', label: 'Hours', render: (row) => row.hours },
      ]}
      rows={[
        { day: 'Monday to Friday', hours: '9 AM to 6 PM' },
        { day: 'Saturday', hours: '10 AM to 2 PM' },
        { day: 'Sunday', hours: 'Closed' },
      ]}
      getRowId={(row) => row.day}
    />
  ),
})

/** With the view on table, it never stacks. It scrolls sideways, also with the arrow keys, and words stay whole. */
export const Scrolling = meta.story({
  render: () => <Team view="table" />,
  decorators: [(Story) => <div style={{ maxWidth: 400 }}><Story /></div>],
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('region', { name: 'People in your team' })).toHaveAttribute('tabindex', '0')
    // Names, roles, dates and badges stay on one line.
    for (const word of ['Elio Baptiste', 'Researcher', 'Invited', 'August 2, 2026']) {
      const range = document.createRange()
      range.selectNodeContents(canvas.getByText(word))
      const lines = new Set([...range.getClientRects()].map((box) => Math.round(box.top)))
      await expect(lines.size).toBe(1)
    }
  },
})

/** Longer text uses more than one line, so the other columns stay close. */
export const LongText = meta.story({
  render: () => (
    <Table
      caption="Courses"
      view="table"
      columns={[
        { key: 'name', label: 'Name', render: (row) => row.name },
        { key: 'about', label: 'About', render: (row) => row.about },
        { key: 'length', label: 'Length', render: (row) => row.length },
      ]}
      rows={[
        { name: 'Memory techniques', about: 'Learn proven ways to remember more, with short exercises you can repeat every day of the week.', length: '4 hours' },
        { name: 'Learn to focus', about: 'Plan your time and keep distractions away.', length: '2 hours' },
      ]}
      getRowId={(row) => row.name}
    />
  ),
})

/** When the table is a section of the page, its name is a heading. */
export const WithHeading = meta.story({
  args: {
    caption: 'Opening hours',
    captionLevel: 2,
    columns: [
      { key: 'day', label: 'Day', render: (row) => (row as string[])[0] },
      { key: 'hours', label: 'Hours', render: (row) => (row as string[])[1] },
    ],
    rows: [['Saturday', '10 AM to 2 PM'], ['Sunday', 'Closed']],
    getRowId: (row) => (row as string[])[0],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Opening hours' })).toBeVisible()
    await expect(canvas.getByRole('table', { name: 'Opening hours' })).toBeVisible()
  },
})

export const DefaultDark = Default.extend({ globals: { theme: 'dark' } })
export const StackedDark = Stacked.extend({ globals: { theme: 'dark' } })
