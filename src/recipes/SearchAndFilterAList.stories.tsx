import { useEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Button } from '../components/Button/Button'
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

function PeopleList({ startSearch = '' }: { startSearch?: string }) {
  const [text, setText] = useState(startSearch)
  // What the list shows. It follows the field after a pause, not on every letter.
  const [search, setSearch] = useState(startSearch)
  const [filters, setFilters] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<TableSort>({ key: 'name', direction: 'ascending' })
  const [selected, setSelected] = useState<string[]>([])
  const searchRef = useRef<HTMLInputElement>(null)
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
      ? `No one found for "${search}"${filters.length ? ' with these filters' : ''}. Check the spelling, or clear the search.`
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
          ref={searchRef}
          label="Search people"
          type="search"
          leadingIcon="search"
          helperText="Type a name"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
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
      {found.length === 0 ? (
        <div>
          <Button
            type="secondary"
            onClick={() => {
              setText('')
              showResults('')
              // This button is gone now. The filters stay.
              searchRef.current?.focus()
            }}
          >
            Clear search
          </Button>
        </div>
      ) : (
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
  argTypes: { startSearch: { table: { disable: true } } },
})

/** Search, filters, number of results, list and pages, in this order. After changing page, focus goes to the top of the list. */
export const TheFullList = meta.story({
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('search', { name: 'People' })).toBeVisible()
    await expect(canvas.getByText('272 people, showing 1 to 4')).toHaveRole('status')
    await userEvent.click(canvas.getByRole('link', { name: 'Next page' }))
    await expect(canvas.getByText('272 people, showing 5 to 8')).toBeVisible()
    await expect(canvas.getByRole('group', { name: 'People, page 2' })).toHaveFocus()
    await userEvent.click(canvas.getByRole('link', { name: 'Previous page' }))
    await expect(canvas.getByText('Ada Holm')).toBeVisible()
  },
})

/** The selected Chip has a check, and the number of results changes. Focus stays on the filter. */
export const AfterChoosingAFilter = meta.story({
  play: async ({ canvas, userEvent }) => {
    const invited = canvas.getByRole('button', { name: 'Invited' })
    await userEvent.click(invited)
    await expect(invited).toHaveAttribute('aria-pressed', 'true')
    await expect(invited).toHaveFocus()
    await expect(canvas.getByText('1 person found')).toHaveRole('status')
    await expect(canvas.queryByRole('navigation')).toBeNull()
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
  },
})

/** Clear search brings everyone back, keeps the filters, and moves focus to the search. Enter shows results at once. */
export const ClearSearch = meta.story({
  args: { startSearch: 'Zoe' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
    const search = canvas.getByRole('searchbox', { name: 'Search people' })
    await expect(search).toHaveFocus()
    await expect(canvas.getByText('272 people, showing 1 to 4')).toBeVisible()
    await userEvent.keyboard('luna{Enter}')
    await waitFor(() => expect(canvas.getByText('1 person found')).toBeVisible(), { timeout: 400 })
  },
})

export const AfterChoosingAFilterMobile = AfterChoosingAFilter.extend({ globals: { viewport: { value: 'mobile1' } } })
export const AfterChoosingAFilterDark = AfterChoosingAFilter.extend({ globals: { theme: 'dark' } })
