import { iconPaths, type IconName } from './icon-paths'

export interface IconProps {
  /** Which icon to show. */
  name: IconName
  /** Size in pixels. */
  size?: 16 | 20 | 24 | 32 | 40 | 48
}

/**
 * An icon in the color of the text around it. Always decorative and hidden
 * from screen readers, so the control or the text next to it must have the name.
 *
 * Icons are [Material Icons and Material Symbols by Google](https://fonts.google.com/icons),
 * under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).
 */
export function Icon({ name, size = 24 }: IconProps) {
  return (
    <svg
      className={name === 'spinner' ? 'wa11y-spinner' : undefined}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}
