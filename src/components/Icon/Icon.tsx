import { iconPaths, type IconName } from './icon-paths'

export interface IconProps {
  /** Which icon to show. */
  name: IconName
}

/**
 * A 24px icon in the color of the text around it. Always decorative and hidden
 * from screen readers, so the control or the text next to it must have the name.
 */
export function Icon({ name }: IconProps) {
  return (
    <svg
      className={name === 'spinner' ? 'wa11y-spinner' : undefined}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}
