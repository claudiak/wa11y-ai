import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { LogoLink } from '../Navigation/LogoLink'
import { Logo } from './Logo'

const meta = preview.meta({
  title: 'Logo/Logo',
  component: Logo,
  subcomponents: { LogoLink },
})

export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('img', { name: 'wA11y' })).toBeVisible()
    await expect(canvasElement.querySelector('[data-for="dark"]')).not.toBeVisible()
  },
})

export const Favicon = meta.story({ args: { type: 'favicon' } })

/** In dark mode the inverse logo shows. */
export const DefaultDark = meta.story({
  globals: { theme: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-for="dark"]')).toBeVisible()
    await expect(canvasElement.querySelector('[data-for="light"]')).not.toBeVisible()
  },
})

export const FaviconDark = Favicon.extend({ globals: { theme: 'dark' } })

/** Opens the home page. Screen readers hear "wA11y.io home". */
export const AsLink = meta.story({
  name: 'Link',
  render: () => <LogoLink aria-label="wA11y.io home" href="#home" />,
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'wA11y.io home' })
    await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
  },
})
