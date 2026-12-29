import { useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icon-paths'
import { Tooltip } from '../Tooltip/Tooltip'
import type { NavigationLink } from './navigation-link'

export interface SidebarLink extends NavigationLink {
  icon: IconName
}

export interface SidebarGroup {
  label: string
  icon: IconName
  /** The links inside. Never put a group in a group. */
  items: NavigationLink[]
  /** A group with the current page always starts open. */
  defaultOpen?: boolean
}

export interface SidebarProps {
  items: (SidebarLink | SidebarGroup)[]
  /** The name for screen readers. It must be different from "Main". */
  label?: string
  /** Shows the button that makes the menu narrow or wide. Turn it off inside the Header. */
  canResize?: boolean
  /** Starts with icons only. Each one has a Tooltip with its name. */
  defaultNarrow?: boolean
  /** For example, to remember what people chose. */
  onNarrowChange?: (narrow: boolean) => void
  narrowLabel?: string
  wideLabel?: string
}

const hasCurrent = (group: SidebarGroup) => group.items.some((item) => item.current)

/**
 * The links inside one area of the site. Under 1024px do not show it next to the
 * content: put it in the `menu` of the Header.
 */
export function Sidebar({
  items,
  label = 'Your space',
  canResize = true,
  defaultNarrow = false,
  onNarrowChange,
  narrowLabel = 'Make menu narrow',
  wideLabel = 'Make menu wide',
}: SidebarProps) {
  const [isNarrow, setIsNarrow] = useState(defaultNarrow)
  const [openGroups, setOpenGroups] = useState(() =>
    items.flatMap((item) =>
      'items' in item && (item.defaultOpen || hasCurrent(item)) ? [item.label] : [],
    ),
  )
  const rootRef = useRef<HTMLElement>(null)
  const pressed = useRef<string>(undefined)
  const narrow = canResize && isNarrow

  // The button people pressed is drawn again in the new size, so give it focus back.
  useLayoutEffect(() => {
    if (!pressed.current) return
    const buttons = rootRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? []
    Array.from(buttons).find((button) => button.dataset.name === pressed.current)?.focus()
    pressed.current = undefined
  }, [narrow])

  function resize(next: boolean, buttonName: string) {
    pressed.current = buttonName
    setIsNarrow(next)
    onNarrowChange?.(next)
  }

  function toggle(group: SidebarGroup) {
    const isOpen = openGroups.includes(group.label)
    if (narrow) {
      // There is no room for the links, so the menu gets wide first.
      if (!isOpen) setOpenGroups([...openGroups, group.label])
      resize(false, group.label)
    } else {
      setOpenGroups(
        isOpen
          ? openGroups.filter((name) => name !== group.label)
          : [...openGroups, group.label],
      )
    }
  }

  const withTooltip = (name: string, control: ReactElement<{ 'aria-label'?: string }>) =>
    narrow ? (
      <Tooltip message={name} position="right">
        {control}
      </Tooltip>
    ) : (
      control
    )

  const content = (icon: IconName, name: string, arrow?: IconName) => (
    <>
      <Icon name={icon} />
      {!narrow && <span>{name}</span>}
      {!narrow && arrow && <Icon name={arrow} />}
    </>
  )

  const sizeLabel = narrow ? wideLabel : narrowLabel

  return (
    <nav
      ref={rootRef}
      className="wa11y-sidebar"
      aria-label={label}
      data-view={narrow ? 'narrow' : 'full'}
    >
      <ul>
        {items.map((item) => {
          if (!('items' in item)) {
            return (
              <li key={item.href}>
                {withTooltip(
                  item.label,
                  <a
                    className="wa11y-sidebar-item"
                    href={item.href}
                    aria-label={narrow ? item.label : undefined}
                    aria-current={item.current ? 'page' : undefined}
                    onClick={item.onClick}
                  >
                    {content(item.icon, item.label)}
                  </a>,
                )}
              </li>
            )
          }

          const isOpen = !narrow && openGroups.includes(item.label)
          return (
            <li key={item.label}>
              {withTooltip(
                item.label,
                <button
                  type="button"
                  className="wa11y-sidebar-item"
                  data-name={item.label}
                  aria-label={narrow ? item.label : undefined}
                  aria-expanded={isOpen}
                  // The current page is inside, where people cannot see it now.
                  aria-current={!isOpen && hasCurrent(item) ? 'true' : undefined}
                  onClick={() => toggle(item)}
                >
                  {content(item.icon, item.label, isOpen ? 'expand-less' : 'expand-more')}
                </button>,
              )}
              {isOpen && (
                <ul>
                  {item.items.map((link) => (
                    <li key={link.href}>
                      <a
                        className="wa11y-sidebar-item"
                        data-level="2"
                        href={link.href}
                        aria-current={link.current ? 'page' : undefined}
                        onClick={link.onClick}
                      >
                        <span>{link.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
      {canResize && (
        <div className="wa11y-sidebar-size">
          {withTooltip(
            sizeLabel,
            <button
              type="button"
              className="wa11y-sidebar-item"
              data-name="size"
              aria-label={narrow ? sizeLabel : undefined}
              aria-expanded={!narrow}
              onClick={() => resize(!narrow, 'size')}
            >
              {content(narrow ? 'chevron-right' : 'chevron-left', sizeLabel)}
            </button>,
          )}
        </div>
      )}
    </nav>
  )
}
