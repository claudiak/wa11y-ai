import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'

const styles = [
  ['Display', 'wa11y-display'],
  ['Display SM', 'wa11y-display-sm'],
  ['H1', 'wa11y-h1'],
  ['H2', 'wa11y-h2'],
  ['H3', 'wa11y-h3'],
  ['H4', 'wa11y-h4'],
  ['Body LG', 'wa11y-body-lg'],
  ['Body', 'wa11y-body'],
  ['Body SM', 'wa11y-body-sm'],
  ['Label', 'wa11y-label'],
  ['Label SM', 'wa11y-label-sm'],
]

function Typography() {
  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {styles.map(([name, className]) => (
        <p key={name} className={className} style={{ margin: 0 }}>
          {name}: Design for everyone
        </p>
      ))}
    </div>
  )
}

const meta = preview.meta({
  title: 'Foundations/Typography',
  component: Typography,
})

/** Make the window narrower than 600px, and the big headings get smaller. */
export const TextStyles = meta.story({
  play: async ({ canvas }) => {
    const small = window.innerWidth < 600
    await expect(getComputedStyle(canvas.getByText(/^H1/)).fontSize).toBe(small ? '32px' : '40px')
    await expect(getComputedStyle(canvas.getByText(/^H1/)).fontFamily).toContain('Fraunces')
    await expect(getComputedStyle(canvas.getByText(/^H2/)).fontFamily).toContain('Atkinson')
  },
})
