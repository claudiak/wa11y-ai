import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icon-paths'

export interface TabItem {
  id: string
  /** One or two words. */
  label: string
  icon?: IconName
  /** The section this tab shows. */
  content: ReactNode
}

export interface TabsProps {
  /** The name of the group for screen readers, such as "Component details". */
  label: string
  tabs: TabItem[]
  /** The id of the selected tab. Leave it out to let the tabs remember it. */
  selected?: string
  defaultSelected?: string
  onChange?: (id: string) => void
  /** Auto selects with the arrow keys. If sections load slowly, use manual: it waits for Enter or Space. */
  activation?: 'auto' | 'manual'
}

/**
 * Switches between related sections in the same place on the page. To go to another
 * page, use Link. If people need to compare the sections, show them all.
 */
export function Tabs({
  label,
  tabs,
  selected: controlled,
  defaultSelected,
  onChange,
  activation = 'auto',
}: TabsProps) {
  const [remembered, setRemembered] = useState(defaultSelected ?? tabs[0]?.id)
  const selected = controlled ?? remembered
  const listRef = useRef<HTMLDivElement>(null)
  const baseId = useId()

  // Moves only the row, never the page.
  useLayoutEffect(() => {
    const list = listRef.current
    const tab = list?.querySelector('[aria-selected="true"]')
    if (!list || !tab) return
    const row = list.getBoundingClientRect()
    const box = tab.getBoundingClientRect()
    if (box.left < row.left) list.scrollLeft += box.left - row.left
    else if (box.right > row.right) list.scrollLeft += box.right - row.right
  }, [selected])

  function select(id: string) {
    if (id === selected) return
    setRemembered(id)
    onChange?.(id)
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    const last = tabs.length - 1
    const targets: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault()
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[target].focus()
    if (activation === 'auto') select(tabs[target].id)
  }

  return (
    <div className="wa11y-tabs">
      <div ref={listRef} className="wa11y-tabs-list" role="tablist" aria-label={label}>
        {tabs.map(({ id, label, icon }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${baseId}-${id}`}
            aria-selected={id === selected}
            aria-controls={`${baseId}-${id}-panel`}
            tabIndex={id === selected ? 0 : -1}
            onClick={() => select(id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {icon && <Icon name={icon} size={20} />}
            <span>{label}</span>
          </button>
        ))}
      </div>
      {tabs.map(({ id, content }) => (
        <div
          key={id}
          className="wa11y-tabs-panel"
          role="tabpanel"
          id={`${baseId}-${id}-panel`}
          aria-labelledby={`${baseId}-${id}`}
          tabIndex={0}
          hidden={id !== selected}
        >
          {content}
        </div>
      ))}
    </div>
  )
}
