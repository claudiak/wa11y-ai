import { useEffect, useRef, useState } from 'react'
import { Alert } from '../components/Alert/Alert'
import { Button } from '../components/Button/Button'
import { ChipGroup } from '../components/Chip/ChipGroup'
import { FilterChip } from '../components/Chip/FilterChip'
import { RemovableChip } from '../components/Chip/RemovableChip'
import { Dropdown } from '../components/Dropdown/Dropdown'
import { IconButton } from '../components/IconButton/IconButton'
import { Pagination } from '../components/Pagination/Pagination'
import { Skeleton } from '../components/Skeleton/Skeleton'
import { Table, type TableColumn, type TableSort } from '../components/Table/Table'
import { TextField } from '../components/TextField/TextField'
import { statuses, team, teamColumns, type Person } from '../recipes/example-team'
import { Section } from './Section'
import { full, narrow, stack } from './layout'

const more = ['Sam Abe', 'Sara Berg', 'Sven Costa', 'Tara Diaz', 'Theo Endo', 'Uma Faye', 'Vera Garcia', 'Yusuf Haas']
const everyone: Person[] = [
  ...team,
  ...more.map((name, index) => ({
    name,
    role: ['Designer', 'Developer', 'Writer'][index % 3],
    status: 'Active' as const,
    joined: `2026-0${1 + (index % 5)}-1${index}`,
  })),
]
const perPage = 4

const columns: TableColumn<Person>[] = [
  ...teamColumns,
  {
    key: 'actions',
    label: 'Actions',
    render: ({ name }) => <IconButton icon="mail" type="ghost" aria-label={`Write to ${name}`} />,
  },
]

function PeopleList() {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<TableSort>({ key: 'name', direction: 'ascending' })
  const [selected, setSelected] = useState<string[]>([])
  const list = useRef<HTMLDivElement>(null)

  const key = sort.key as 'name' | 'status' | 'joined'
  const found = everyone
    .filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()))
    .filter(({ status }) => filters.length === 0 || filters.includes(status))
    .sort((a, b) => a[key].localeCompare(b[key]) * (sort.direction === 'ascending' ? 1 : -1))
  const count = found.length === 1 ? '1 person found' : `${found.length} people found`

  return (
    <div style={{ ...stack, ...full }}>
      <form role="search" aria-label="People" style={{ ...stack, ...narrow }} onSubmit={(event) => event.preventDefault()}>
        <TextField
          label="Search people"
          type="search"
          leadingIcon="search"
          helperText="Type a name"
          autoComplete="off"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          onClear={() => {
            setSearch('')
            setPage(1)
          }}
        />
        <ChipGroup
          label="Filter by status"
          message={found.length ? count : 'No one found. Check the spelling, or turn off a filter.'}
        >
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
          <div ref={list} role="group" aria-label={`People, page ${page}`} tabIndex={-1} style={full}>
            <Table
              caption="People in this course"
              captionLevel={3}
              columns={columns}
              rows={found.slice((page - 1) * perPage, page * perPage)}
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
          {found.length > perPage && (
            <Pagination
              page={page}
              total={Math.ceil(found.length / perPage)}
              getHref={(number) => `#people-page-${number}`}
              onPageChange={(number, event) => {
                event.preventDefault()
                setPage(number)
                list.current?.focus()
              }}
            />
          )}
        </>
      )}
    </div>
  )
}

const friends = ['Amos Reed', 'Arjan Singh', 'Nia Okoro', 'Yuna Kim'].map((name) => ({ value: name, label: name }))

function Invite() {
  const [chosen, setChosen] = useState<string[]>(['Nia Okoro'])
  const [error, setError] = useState(false)
  const [sent, setSent] = useState(0)
  return (
    <div style={{ ...stack, ...narrow }}>
      <h3 style={{ margin: 0 }}>Invite people</h3>
      <Dropdown
        multiple
        search
        label="People you know"
        placeholder="Choose people"
        helperText="Type a name to find it faster"
        options={friends}
        value={chosen}
        onChange={(next) => {
          setChosen(next)
          setError(false)
        }}
        error={error ? 'Error: choose one person or more' : undefined}
      />
      <ChipGroup label="People to invite" message={`${chosen.length} chosen`}>
        {chosen.map((name) => (
          <RemovableChip key={name} onRemove={() => setChosen(chosen.filter((other) => other !== name))}>
            {name}
          </RemovableChip>
        ))}
      </ChipGroup>
      <Button
        leadingIcon="mail"
        onClick={() => {
          setError(chosen.length === 0)
          setSent(chosen.length)
          if (chosen.length) setChosen([])
        }}
      >
        Send invitations
      </Button>
      <Alert
        status="success"
        title={sent === 1 ? '1 invitation sent' : `${sent} invitations sent`}
        open={sent > 0}
        onClose={() => setSent(0)}
      />
    </div>
  )
}

export function People() {
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2500)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <Section id="people" title="People">
      <Button type="secondary" leadingIcon="refresh" onClick={() => setLoading(true)}>Load the list again</Button>
      <div style={full}>
        <Skeleton type="table" count={4} label="Loading people" loading={loading} resultMessage="The list is ready">
          <PeopleList />
        </Skeleton>
      </div>
      <Invite />
    </Section>
  )
}
