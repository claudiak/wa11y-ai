import favicon from './favicon.png'
import faviconInverse from './favicon-inverse.png'
import logo from './logo.png'
import logoInverse from './logo-inverse.png'

export interface LogoProps {
  /** The favicon is only the symbol, for very small places. */
  type?: 'default' | 'favicon'
  /** Use it when the name is already there, such as inside a LogoLink. */
  decorative?: boolean
}

const images = {
  default: { light: logo, dark: logoInverse, width: 156 },
  favicon: { light: favicon, dark: faviconInverse, width: 42 },
} as const

/** The wA11y logo. It changes by itself in dark mode. To make it a link, use LogoLink. */
export function Logo({ type = 'default', decorative = false }: LogoProps) {
  const { light, dark, width } = images[type]

  return (
    <span
      className="wa11y-logo"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'wA11y'}
      aria-hidden={decorative || undefined}
    >
      {/* Lazy, so the browser only loads the one that shows. */}
      <img src={light} alt="" width={width} height={37} loading="lazy" data-for="light" />
      <img src={dark} alt="" width={width} height={37} loading="lazy" data-for="dark" />
    </span>
  )
}
