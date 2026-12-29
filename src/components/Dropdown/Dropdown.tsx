import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { FieldMessage } from '../FieldMessage/FieldMessage'
import { Icon } from '../Icon/Icon'
import { TextField } from '../TextField/TextField'

export interface DropdownOption {
  value: string
  /** Keep it short. */
  label: string
}

interface CommonProps {
  /** Always visible. Never use the placeholder as a label. */
  label: string
  /** 5 options or more. For fewer, use RadioGroup, so people see every option. */
  options: DropdownOption[]
  /** Shown until something is selected, such as "Select a country". */
  placeholder?: string
  /** Extra help, always visible under the field. */
  helperText?: string
  /** Say how to fix it, such as "Error: select a country". */
  error?: string
  /** Shows "(required)". Your form checks it, and shows an error if it is missing. */
  required?: boolean
  /** People can reach and read the choice, but not change it. */
  readOnly?: boolean
  /** Adds a search field to the list. Use it for more than about 10 options. */
  search?: boolean
  searchLabel?: string
  searchPlaceholder?: string
  /** Shown when nothing matches, and announced with the number of results. */
  resultsText?: (count: number) => string
  /** The name of the answer in the form. */
  name?: string
  /** Lets an ErrorSummary link to the field. */
  id?: string
}

interface SingleProps {
  /** People can choose more than one option. The values are then lists. */
  multiple?: false
  /** The selected value. Leave it out to let the dropdown remember it. */
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
}

interface MultipleProps {
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
}

export type DropdownProps = CommonProps & (SingleProps | MultipleProps)

const toList = (value: string | string[]) => (Array.isArray(value) ? value : value ? [value] : [])

/** Ignores capitals and accents, so "mexico" finds "México". */
const simplify = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

const countResults = (count: number) =>
  count === 0 ? 'No results' : count === 1 ? '1 result' : `${count} results`

/** Lets people choose from a longer list. For links or actions, use Menu. */
export function Dropdown(props: DropdownProps) {
  const {
    label,
    options,
    value,
    defaultValue = '',
    placeholder = 'Select an option',
    helperText,
    error,
    required = false,
    readOnly = false,
    search = false,
    searchLabel = 'Search',
    searchPlaceholder = 'Type to filter',
    resultsText = countResults,
    multiple = false,
    name,
    id,
  } = props
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const partId = (part: string) => `${fieldId}-${part}`
  const [ownValue, setOwnValue] = useState(() => toList(defaultValue))
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(0)
  const [query, setQuery] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const fieldRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const typed = useRef({ text: '', time: 0 })

  const selectedValues = value === undefined ? ownValue : toList(value)
  const selectedLabels = options.filter((o) => selectedValues.includes(o.value)).map((o) => o.label)
  const visible = query
    ? options.filter((option) => simplify(option.label).includes(simplify(query.trim())))
    : options
  const results = query ? resultsText(visible.length) : ''
  const firstSelected = options.findIndex((option) => selectedValues.includes(option.value))
  const describedBy = [error && partId('error'), helperText && partId('helper')]
    .filter(Boolean)
    .join(' ')
  // These go on whichever element has focus while the list is open.
  const listProps = {
    'aria-controls': open && visible.length ? partId('list') : undefined,
    'aria-activedescendant': open && visible[current] ? partId(`option-${current}`) : undefined,
  }

  function openList(index = Math.max(firstSelected, 0), text = '') {
    if (readOnly) return
    setQuery(text)
    setCurrent(index)
    setOpen(true)
  }

  function close() {
    if (search) fieldRef.current?.focus()
    setOpen(false)
  }

  function select(index: number) {
    const option = visible[index]
    if (!option) return
    const isSelected = selectedValues.includes(option.value)
    setCurrent(index)
    if (props.multiple) {
      // Keep the order of the options, not the order of the presses.
      const next = options
        .map((o) => o.value)
        .filter((v) => (v === option.value ? !isSelected : selectedValues.includes(v)))
      setOwnValue(next)
      props.onChange?.(next)
      return
    }
    close()
    if (isSelected) return
    setOwnValue([option.value])
    props.onChange?.(option.value)
  }

  /** Finds the option that starts with what was typed. Repeating a letter goes to the next one. */
  function findTyped(key: string) {
    const now = Date.now()
    const text = (now - typed.current.time < 500 ? typed.current.text : '') + simplify(key)
    typed.current = { text, time: now }
    const repeated = [...text].every((letter) => letter === text[0])
    const start = repeated ? text[0] : text
    const from = open ? current : firstSelected
    const first = repeated ? from + 1 : Math.max(from, 0)
    const order = options.map((_, i) => (first + i) % options.length)
    return order.find((i) => simplify(options[i].label).startsWith(start))
  }

  /** The keys that work the same in the field and in the search field. */
  function handleListKey(event: KeyboardEvent) {
    const { key } = event
    if (key === 'ArrowDown') setCurrent(Math.max(Math.min(current + 1, visible.length - 1), 0))
    else if (key === 'ArrowUp') setCurrent(Math.max(current - 1, 0))
    else if (key === 'Enter') {
      // Holding the key down must not open the list and choose at once.
      if (!event.repeat) select(current)
    } else if (key === 'Escape') {
      // Only the list closes, not a dialog around it.
      event.stopPropagation()
      close()
    } else return
    event.preventDefault()
  }

  function handleFieldKeyDown(event: KeyboardEvent) {
    const { key } = event
    if (event.ctrlKey || event.metaKey || (event.altKey && key.length === 1)) return
    const isTyping = Date.now() - typed.current.time < 500

    if (key.length === 1 && (key !== ' ' || (isTyping && !search))) {
      event.preventDefault()
      if (search) openList(0, key)
      else openList(findTyped(key) ?? (open ? current : undefined))
    } else if (!open) {
      if (!['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(key)) return
      event.preventDefault()
      openList()
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault()
      setCurrent(key === 'Home' ? 0 : visible.length - 1)
    } else if (key === ' ') {
      event.preventDefault()
      if (!event.repeat) select(current)
    } else handleListKey(event)
  }

  function handleSearchKeyDown(event: KeyboardEvent) {
    // Letters that are still being composed, such as Japanese, are not commands.
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Tab' && event.shiftKey) {
      event.preventDefault()
      close()
    } else handleListKey(event)
  }

  useLayoutEffect(() => {
    const panel = panelRef.current
    const field = fieldRef.current
    if (!open || !panel || !field) return
    // Open upwards when there is more room there.
    const { top, bottom } = field.getBoundingClientRect()
    const roomBelow = document.documentElement.clientHeight - bottom
    if (panel.offsetHeight + 8 > roomBelow && top > roomBelow) panel.dataset.side = 'top'
    const input = searchRef.current
    input?.focus()
    input?.setSelectionRange(input.value.length, input.value.length)
  }, [open])

  // Keep the current option in view.
  useLayoutEffect(() => {
    if (open) listRef.current?.children[current]?.scrollIntoView({ block: 'nearest' })
  }, [open, current])

  // Screen readers hear the number of results after a pause in typing, not on every key.
  useEffect(() => {
    const timer = setTimeout(() => setAnnouncement(open ? results : ''), 500)
    return () => clearTimeout(timer)
  }, [open, results])

  const list = visible.length > 0 && (
    <div
      ref={listRef}
      id={partId('list')}
      role="listbox"
      // Browsers add a Tab stop to areas that scroll. The list does not need one.
      tabIndex={-1}
      className="wa11y-dropdown-options"
      aria-labelledby={partId('label')}
      aria-multiselectable={multiple || undefined}
    >
      {visible.map((option, index) => {
        const isSelected = selectedValues.includes(option.value)
        return (
          <div
            key={option.value}
            id={partId(`option-${index}`)}
            role="option"
            className="wa11y-dropdown-option"
            aria-selected={isSelected}
            data-current={index === current || undefined}
            onClick={() => select(index)}
          >
            {multiple && (
              <span className="wa11y-dropdown-box">
                {isSelected && <Icon name="check" size={20} />}
              </span>
            )}
            <span className="wa11y-dropdown-option-label">{option.label}</span>
            {!multiple && isSelected && <Icon name="check" />}
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="wa11y-dropdown">
      <span
        id={partId('label')}
        className="wa11y-dropdown-label"
        onClick={() => fieldRef.current?.focus()}
      >
        {label}
        {required && <span className="wa11y-field-hint" aria-hidden="true"> (required)</span>}
        {readOnly && <span className="wa11y-field-hint"> (read only)</span>}
      </span>
      <div
        className="wa11y-dropdown-control"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
        }}
      >
        <div
          ref={fieldRef}
          id={fieldId}
          role="combobox"
          tabIndex={0}
          className="wa11y-dropdown-field"
          aria-labelledby={partId('label')}
          aria-describedby={describedBy || undefined}
          aria-haspopup={search ? 'dialog' : 'listbox'}
          aria-expanded={open}
          {...(search ? { 'aria-controls': open ? partId('panel') : undefined } : listProps)}
          aria-required={required || undefined}
          aria-readonly={readOnly || undefined}
          aria-invalid={error ? true : undefined}
          onClick={() => (open ? close() : openList())}
          onKeyDown={handleFieldKeyDown}
        >
          <span data-placeholder={selectedLabels.length ? undefined : ''}>
            {selectedLabels.join(', ') || placeholder}
          </span>
          {!readOnly && <Icon name="expand-more" />}
        </div>
        {open && (
          <div
            ref={panelRef}
            id={partId('panel')}
            className="wa11y-dropdown-panel"
            role={search ? 'dialog' : undefined}
            aria-labelledby={search ? partId('label') : undefined}
            // Focus stays where it is while people press options or scroll.
            onMouseDown={(event) => {
              if (!(event.target instanceof HTMLInputElement)) event.preventDefault()
            }}
          >
            {search && (
              <TextField
                ref={searchRef}
                label={searchLabel}
                placeholder={searchPlaceholder}
                leadingIcon="search"
                autoComplete="off"
                role="combobox"
                aria-autocomplete="list"
                aria-haspopup="listbox"
                aria-expanded={visible.length > 0}
                {...listProps}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setCurrent(0)
                }}
                onKeyDown={handleSearchKeyDown}
              />
            )}
            {list || <p className="wa11y-dropdown-empty">{resultsText(0)}</p>}
          </div>
        )}
      </div>
      {name &&
        (multiple ? selectedValues : [selectedValues[0] ?? '']).map((selected) => (
          <input key={selected} type="hidden" name={name} value={selected} />
        ))}
      {error && <FieldMessage id={partId('error')} status="error">{error}</FieldMessage>}
      {helperText && <FieldMessage id={partId('helper')}>{helperText}</FieldMessage>}
      {search && (
        <span role="status" className="wa11y-visually-hidden">
          {announcement}
        </span>
      )}
    </div>
  )
}
