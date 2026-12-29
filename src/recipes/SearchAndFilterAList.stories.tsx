import { useEffect, useRef, useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ChipGroup } from '../components/Chip/ChipGroup'
import { FilterChip } from '../components/Chip/FilterChip'
import { Pagination } from '../components/Pagination/Pagination'
import { Table, type TableSort } from '../components/Table/Table'
import { TextField } from '../components/TextField/TextField'
import { statuses, team, teamColumns, type Person } from './example-team'

const firstNames = ['Sam', 'Sara', 'Sven', 'Tara', 'Theo', 'Tomas', 'Uma', 'Vera', 'Viktor', 'Wren', 'Yara', 'Yusuf', 'Zane', 'Zuri']
const lastNames = ['Abe', 'Berg', 'Costa', 'Diaz', 'Endo', 'Faye', 'Garcia', 'Haas', 'Ito', 'Jansen', 'Kaya', 'Lopez', 'Moreau', 'Nkosi', 'Okafor', 'Park', 'Quinn', 'Rossi', 'Silva', 'Tran']

/** 272 people, to have many pages. */
const people: Person[] = [
  ...team,
  ...firstNames
    .flatMap((first) => lastNames.map((last) => `${first} ${last}`))
    .slice(0, 268)
    .map((name, index) => ({
      name,
      role: ['Designer', 'Developer', 'Researcher', 'Writer'][index % 4],
      status: 'Active' as const,
      joined: new Date(Date.UTC(2025, 0, 1 + index)).toISOString().slice(0, 10),
    })),
]
const perPage = 4

function PeopleList() {
  const [text, setText] = useState('')
  // What the list shows. It follows the field after a pause, not on every letter.
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<TableSort>({ key: 'name', direction: 'ascending' })
  const [selected, setSelected] = useState<string[]>([])
  const listRef = useRef<HTMLDivElement>(null)

  function showResults(value: string) {
    setSearch(value.trim())
    setPage(1)
  }

  useEffect(() => {
    if (text.trim() === search) return
    const timer = setTimeout(() => showResults(text), 600)
    return () => clearTimeout(timer)
  }, [text, search])

  const key = sort.key as 'name' | 'status' | 'joined'
  const found = people
    .filter(({ name }) => name.toLowerCase().includes(search.toLowerCase()))
    .filter(({ status }) => filters.length === 0 || filters.includes(status))
    .sort((a, b) => a[key].localeCompare(b[key]) * (sort.direction === 'ascending' ? 1 : -1))
  const start = (page - 1) * perPage
  const rows = found.slice(start, start + perPage)
  const count = found.length === 1 ? '1 person' : `${found.length} people`
  const message =
    found.length === 0
      ? `No one found for "${search}"${filters.length ? ` in ${filters.join(' or ')}` : ''}. Check the spelling, or ${filters.length ? 'turn off a filter' : 'clear the search'}.`
      : found.length > perPage
        ? `${count}, showing ${start + 1} to ${start + rows.length}`
        : `${count} found`

  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 720 }}>
      <form
        role="search"
        aria-label="People"
        style={{ display: 'grid', gap: 16 }}
        onSubmit={(event) => {
          event.preventDefault()
          showResults(text)
        }}
      >
        <TextField
          label="Search people"
          type="search"
          leadingIcon="search"
          helperText="Type a name"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onClear={() => {
            setText('')
            showResults('')
          }}
        />
        <ChipGroup label="Filter by status" message={message}>
          {statuses.map((status) => (
            <FilterChip
              key={status}
              pressed={filters.includes(status)}
              onChange={(pressed) => {
                setFilters(pressed ? [...filters, status] : filters.filter((other) => other !== status))
                setPage(1)
              }}
            >
              {status}
            </FilterChip>
          ))}
        </ChipGroup>
      </form>
      {found.length > 0 && (
        <>
          <div ref={listRef} role="group" aria-label={`People, page ${page}`} tabIndex={-1}>
            <Table
              caption="People in your team"
              columns={teamColumns}
              rows={rows}
              getRowId={(person) => person.name}
              sort={sort}
              onSortChange={(next) => {
                setSort(next)
                setPage(1)
              }}
              selection={{
                selected,
                onChange: setSelected,
                getLabel: (person) => `Select ${person.name}`,
                allLabel: 'Select all people on this page',
              }}
            />
          </div>
          <Pagination
            view="compact"
            page={page}
            total={Math.ceil(found.length / perPage)}
            getHref={(number) => `#page-${number}`}
            onPageChange={(number, event) => {
              event.preventDefault()
              setPage(number)
              listRef.current?.focus()
            }}
          />
        </>
      )}
    </div>
  )
}

const meta = preview.meta({
  title: 'Recipes/Search and filter a list',
  component: PeopleList,
})

/** Search, filters, number of results, list and pages, in this order. The x in the field shows only when there is something to clear. After changing page, focus goes to the top of the list. */
export const TheFullList = meta.story({
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('search', { name: 'People' })).toBeVisible()
    await expect(canvas.getByText('272 people, showing 1 to 4')).toHaveRole('status')
    await expect(canvas.queryByRole('button', { name: /^Clear/ })).toBeNull()
    await userEvent.click(canvas.getByRole('link', { name: 'Next page' }))
    await expect(canvas.getByText('272 people, showing 5 to 8')).toBeVisible()
    await expect(canvas.getByRole('group', { name: 'People, page 2' })).toHaveFocus()
    await userEvent.click(canvas.getByRole('link', { name: 'Previous page' }))
    await expect(canvas.getByText('Ada Holm')).toBeVisible()
  },
})

/**
 * The selected Chip has a check, and the number of results changes. Press it again to
 * turn it off. Focus stays on the filter.
 *
 * With a few filters, always in view, that is enough. With many filters, or filters hidden
 * in a menu, add a "Clear filters" button that shows only when a filter is on. On desktop it
 * goes beside the filters, on the same line, not below them. On small screens it can wrap
 * under them. After pressing it, move focus to the first filter.
 */
export const AfterChoosingAFilter = meta.story({
  play: async ({ canvas, userEvent }) => {
    const invited = canvas.getByRole('button', { name: 'Invited' })
    await userEvent.click(invited)
    await expect(invited).toHaveAttribute('aria-pressed', 'true')
    await expect(invited).toHaveFocus()
    await expect(canvas.getByText('1 person found')).toHaveRole('status')
    await expect(canvas.queryByRole('navigation')).toBeNull()

    await userEvent.click(invited)
    await expect(invited).toHaveAttribute('aria-pressed', 'false')
    await expect(invited).toHaveFocus()
    await expect(canvas.getByText('272 people, showing 1 to 4')).toHaveRole('status')
    await userEvent.click(invited)
  },
})

/** Keep the search and the filters, so people can change them. */
export const NoResults = meta.story({
  play: async ({ canvas, userEvent }) => {
    const search = canvas.getByRole('searchbox', { name: 'Search people' })
    await userEvent.type(search, 'Zoe')
    // Nothing changes while people type.
    await expect(canvas.getByText('272 people, showing 1 to 4')).toBeVisible()
    const message = await canvas.findByText(/^No one found for "Zoe"\./, undefined, { timeout: 2000 })
    await expect(message).toHaveRole('status')
    await expect(search).toHaveFocus()
    await expect(search).toHaveValue('Zoe')
    await expect(canvas.getAllByRole('button', { name: /^Clear/ })).toHaveLength(1)
    await expect(canvas.getByRole('button', { name: 'Clear search' })).toBeVisible()
  },
})

/** With a filter on, the message names it, so people know where they searched. */
export const NoResultsInAFilter = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Active' }))
    // Enter shows results at once.
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search people' }), 'Zoe{Enter}')
    await expect(
      canvas.getByText('No one found for "Zoe" in Active. Check the spelling, or turn off a filter.'),
    ).toHaveRole('status')
  },
})

/** The x comes right after the field. It clears only the search, keeps the filters, and focus goes back to the field. */
export const ClearSearch = meta.story({
  play: async ({ canvas, userEvent }) => {
    const search = canvas.getByRole('searchbox', { name: 'Search people' })
    const active = canvas.getByRole('button', { name: 'Active' })
    await userEvent.click(active)
    await userEvent.type(search, 'sa{Enter}')
    await expect(canvas.getByText('40 people, showing 1 to 4')).toHaveRole('status')

    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Clear search' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(search).toHaveFocus()
    await expect(search).toHaveValue('')
    await expect(canvas.queryByRole('button', { name: 'Clear search' })).toBeNull()
    await expect(active).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByText('270 people, showing 1 to 4')).toHaveRole('status')
  },
})

export const AfterChoosingAFilterMobile = AfterChoosingAFilter.extend({ globals: { viewport: { value: 'mobile1' } } })
export const AfterChoosingAFilterDark = AfterChoosingAFilter.extend({ globals: { theme: 'dark' } })
export const NoResultsMobile = NoResults.extend({ globals: { viewport: { value: 'mobile1' } } })
