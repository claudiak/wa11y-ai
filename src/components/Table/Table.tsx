import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Checkbox } from '../Checkbox/Checkbox'
import { Icon } from '../Icon/Icon'
import { useNarrow } from '../useNarrow'

type Direction = 'ascending' | 'descending'

export interface TableSort {
  /** The key of the column. */
  key: string
  direction: Direction
}

export interface TableColumn<Row> {
  key: string
  label: string
  /** What the cell shows: text, an AvatarListing, a Badge, a Link or buttons. */
  render: (row: Row) => ReactNode
  /** Makes the name of the column a button. */
  sortable?: boolean
  /** How the order is announced, such as "A to Z" and "Z to A", or "oldest first". */
  sortText?: Record<Direction, string>
}

export interface TableProps<Row> {
  /** The name of the table. */
  caption: string
  /** Makes the name a heading, when the table is a section of the page. */
  captionLevel?: 2 | 3 | 4
  /** The first column names each row, such as the person. */
  columns: TableColumn<Row>[]
  rows: Row[]
  getRowId: (row: Row) => string
  /** The current order. Your page sorts the rows. */
  sort?: TableSort
  onSortChange?: (sort: TableSort) => void
  /** Adds a checkbox to each row. */
  selection?: {
    /** The ids of the selected rows. */
    selected: string[]
    onChange: (selected: string[]) => void
    /** Name each one with its row, such as "Select Ada Holm". */
    getLabel: (row: Row) => string
    /** Such as "Select all people". */
    allLabel: string
  }
  /**
   * Stacked turns each row into a block. Auto uses it when the table has less than 600px,
   * also in a narrow column on a wide screen. It has no sort buttons or "select all", so
   * offer them above it if people need them. Table never stacks: if it does not fit, it scrolls.
   */
  view?: 'auto' | 'table' | 'stacked'
  sortedText?: (label: string, order: string) => string
}

/** True while the content is wider than the area, so the arrow keys can scroll it. */
function useScrolls() {
  const ref = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const area = ref.current
    if (!area) return
    const observer = new ResizeObserver(() => setScrolls(area.scrollWidth > area.clientWidth))
    observer.observe(area)
    if (area.firstElementChild) observer.observe(area.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return { ref, scrolls }
}

/**
 * Rows and columns to compare or manage things. A row is not pressable: the links and
 * buttons inside it are. Name them with their row, such as "Edit Ada Holm".
 */
export function Table<Row>(props: TableProps<Row>) {
  const { view = 'auto' } = props
  const { ref, isNarrow } = useNarrow<HTMLDivElement>(600)
  const isStacked = view === 'stacked' || (view === 'auto' && isNarrow)
  return (
    <div ref={ref} className="wa11y-table-space">
      {isStacked ? <StackedTable {...props} /> : <FullTable {...props} />}
    </div>
  )
}

function RowCheckbox<Row>({ row, id, selection }: {
  row: Row
  id: string
  selection: NonNullable<TableProps<Row>['selection']>
}) {
  const { selected, onChange, getLabel } = selection
  const checked = selected.includes(id)
  return (
    <Checkbox
      hideLabel
      label={getLabel(row)}
      checked={checked}
      onChange={() => onChange(checked ? selected.filter((other) => other !== id) : [...selected, id])}
    />
  )
}

/** The name of the table: a heading, or plain text with the look of one. */
function Caption({ caption, captionLevel }: Pick<TableProps<unknown>, 'caption' | 'captionLevel'>) {
  const Heading = captionLevel ? (`h${captionLevel}` as const) : 'span'
  return <Heading className={captionLevel ? undefined : 'wa11y-h4'}>{caption}</Heading>
}

function FullTable<Row>({
  caption,
  captionLevel,
  columns,
  rows,
  getRowId,
  sort,
  onSortChange,
  selection,
  sortedText = (label, order) => `Sorted by ${label}, ${order}`,
}: TableProps<Row>) {
  const { ref, scrolls } = useScrolls()
  const [hasSorted, setHasSorted] = useState(false)
  const captionId = useId()
  const ids = rows.map(getRowId)
  const selectedCount = ids.filter((id) => selection?.selected.includes(id)).length
  const sorted = sort && columns.find((column) => column.key === sort.key)

  function changeSort(key: string) {
    const isAscending = sort?.key === key && sort.direction === 'ascending'
    setHasSorted(true)
    onSortChange?.({ key, direction: isAscending ? 'descending' : 'ascending' })
  }

  function changeAll() {
    if (!selection) return
    // Rows on other pages stay as they are.
    const others = selection.selected.filter((id) => !ids.includes(id))
    selection.onChange(selectedCount === ids.length ? others : [...others, ...ids])
  }

  return (
    <div className="wa11y-table">
      <div
        ref={ref}
        className="wa11y-table-scroll"
        role={scrolls ? 'region' : undefined}
        aria-labelledby={scrolls ? captionId : undefined}
        tabIndex={scrolls ? 0 : undefined}
      >
        <table>
          <caption id={captionId}>
            <Caption caption={caption} captionLevel={captionLevel} />
          </caption>
          <thead>
            <tr>
              {selection && (
                <td className="wa11y-table-check">
                  <Checkbox
                    hideLabel
                    label={selection.allLabel}
                    checked={selectedCount === 0 ? false : selectedCount === ids.length || 'mixed'}
                    onChange={changeAll}
                  />
                </td>
              )}
              {columns.map(({ key, label, sortable }) => {
                const direction = sort?.key === key ? sort.direction : undefined
                return (
                  <th key={key} scope="col" aria-sort={direction} data-sortable={sortable}>
                    {sortable ? (
                      <button type="button" onClick={() => changeSort(key)}>
                        <span>{label}</span>
                        <Icon
                          name={direction === undefined ? 'sort' : direction === 'ascending' ? 'arrow-upward' : 'arrow-downward'}
                          size={20}
                        />
                      </button>
                    ) : (
                      label
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const id = ids[index]
              return (
                <tr key={id} data-selected={selection?.selected.includes(id) || undefined}>
                  {selection && (
                    <td className="wa11y-table-check">
                      <RowCheckbox row={row} id={id} selection={selection} />
                    </td>
                  )}
                  {columns.map(({ key, render }, position) =>
                    position === 0 ? (
                      <th key={key} scope="row">{render(row)}</th>
                    ) : (
                      <td key={key}>{render(row)}</td>
                    ),
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p role="status" className="wa11y-visually-hidden">
        {hasSorted && sorted && sortedText(sorted.label, sorted.sortText?.[sort.direction] ?? sort.direction)}
      </p>
    </div>
  )
}

function StackedTable<Row>({ caption, captionLevel, columns, rows, getRowId, selection }: TableProps<Row>) {
  const captionId = useId()
  const [first, ...others] = columns

  return (
    <div className="wa11y-table-stacked">
      <div id={captionId}>
        <Caption caption={caption} captionLevel={captionLevel} />
      </div>
      <ul role="list" aria-labelledby={captionId}>
        {rows.map((row) => {
          const id = getRowId(row)
          return (
            <li key={id} data-selected={selection?.selected.includes(id) || undefined}>
              <div className="wa11y-table-stacked-title">
                {first.render(row)}
                {selection && <RowCheckbox row={row} id={id} selection={selection} />}
              </div>
              <dl>
                {others.map(({ key, label, render }) => (
                  <div key={key}>
                    <dt>{label}</dt>
                    <dd>{render(row)}</dd>
                  </div>
                ))}
              </dl>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
