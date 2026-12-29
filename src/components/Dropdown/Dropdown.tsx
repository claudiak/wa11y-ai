import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { FieldMessage } from '../FieldMessage/FieldMessage'
import { Icon } from '../Icon/Icon'

export interface DropdownOption {
  value: string
  /** Keep it short. */
  label: string
}

export interface DropdownProps {
  /** Always visible. Never use the placeholder as a label. */
  label: string
  /** 5 options or more. For fewer, use RadioGroup, so people see every option. */
  options: DropdownOption[]
  /** The selected value. Leave it out to let the dropdown remember it. */
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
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
  /** The name of the answer in the form. */
  name?: string
  /** Lets an ErrorSummary link to the field. */
  id?: string
}

/** Lets people choose one option from a longer list. For links or actions, use Menu. */
export function Dropdown({
  label,
  options,
  value,
  defaultValue = '',
  onChange,
  placeholder = 'Select an option',
  helperText,
  error,
  required = false,
  readOnly = false,
  name,
  id,
}: DropdownProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const partId = (part: string) => `${fieldId}-${part}`
  const [ownValue, setOwnValue] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(0)
  const fieldRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: '', time: 0 })

  const selectedValue = value ?? ownValue
  const selectedIndex = options.findIndex((option) => option.value === selectedValue)
  const selected = options[selectedIndex]
  const describedBy = [error && partId('error'), helperText && partId('helper')]
    .filter(Boolean)
    .join(' ')

  function openList(index = Math.max(selectedIndex, 0)) {
    if (readOnly) return
    setCurrent(index)
    setOpen(true)
  }

  function select(index: number) {
    setOpen(false)
    const option = options[index]
    if (!option || option.value === selectedValue) return
    setOwnValue(option.value)
    onChange?.(option.value)
  }

  /** Finds the option that starts with what was typed. Repeating a letter goes to the next one. */
  function findTyped(key: string) {
    const now = Date.now()
    const text = (now - typed.current.time < 500 ? typed.current.text : '') + key.toLowerCase()
    typed.current = { text, time: now }
    const repeated = [...text].every((letter) => letter === text[0])
    const search = repeated ? text[0] : text
    const from = open ? current : selectedIndex
    const start = repeated ? from + 1 : Math.max(from, 0)
    const order = options.map((_, i) => (start + i) % options.length)
    return order.find((i) => options[i].label.toLowerCase().startsWith(search))
  }

  function handleKeyDown(event: KeyboardEvent) {
    const { key } = event
    if (event.ctrlKey || event.metaKey || (event.altKey && key.length === 1)) return
    const isTyping = Date.now() - typed.current.time < 500

    if (key.length === 1 && (key !== ' ' || isTyping)) {
      event.preventDefault()
      const match = findTyped(key)
      if (match !== undefined) openList(match)
      else openList(open ? current : undefined)
      return
    }
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(key)) {
        event.preventDefault()
        openList()
      }
      return
    }

    const targets: Record<string, number> = {
      ArrowDown: Math.min(current + 1, options.length - 1),
      ArrowUp: Math.max(current - 1, 0),
      Home: 0,
      End: options.length - 1,
    }
    if (key in targets) {
      event.preventDefault()
      setCurrent(targets[key])
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault()
      // Holding the key down must not open the list and choose at once.
      if (!event.repeat) select(current)
    } else if (key === 'Escape') {
      // Only the list closes, not a dialog around it.
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
  }

  // Open upwards when there is more room there, and keep the current option in view.
  useLayoutEffect(() => {
    const list = listRef.current
    const field = fieldRef.current
    if (!open || !list || !field) return
    const { top, bottom } = field.getBoundingClientRect()
    const roomBelow = document.documentElement.clientHeight - bottom
    if (list.offsetHeight + 8 > roomBelow && top > roomBelow) list.dataset.side = 'top'
  }, [open])

  useLayoutEffect(() => {
    if (open) listRef.current?.children[current]?.scrollIntoView({ block: 'nearest' })
  }, [open, current])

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
      <div className="wa11y-dropdown-control">
        <div
          ref={fieldRef}
          id={fieldId}
          role="combobox"
          tabIndex={0}
          className="wa11y-dropdown-field"
          aria-labelledby={partId('label')}
          aria-describedby={describedBy || undefined}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? partId('list') : undefined}
          aria-activedescendant={open ? partId(`option-${current}`) : undefined}
          aria-required={required || undefined}
          aria-readonly={readOnly || undefined}
          aria-invalid={error ? true : undefined}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
          onBlur={() => setOpen(false)}
        >
          <span data-placeholder={selected ? undefined : ''}>{selected?.label ?? placeholder}</span>
          {!readOnly && <Icon name="expand-more" />}
        </div>
        {open && (
          <div
            ref={listRef}
            id={partId('list')}
            role="listbox"
            className="wa11y-dropdown-list"
            aria-labelledby={partId('label')}
            // Focus stays on the field while people press options or scroll.
            onMouseDown={(event) => event.preventDefault()}
          >
            {options.map((option, index) => (
              <div
                key={option.value}
                id={partId(`option-${index}`)}
                role="option"
                className="wa11y-dropdown-option"
                aria-selected={index === selectedIndex}
                data-current={index === current || undefined}
                onClick={() => select(index)}
              >
                <span>{option.label}</span>
                {index === selectedIndex && <Icon name="check" />}
              </div>
            ))}
          </div>
        )}
      </div>
      {name && <input type="hidden" name={name} value={selectedValue} />}
      {error && <FieldMessage id={partId('error')} status="error">{error}</FieldMessage>}
      {helperText && <FieldMessage id={partId('helper')}>{helperText}</FieldMessage>}
    </div>
  )
}
