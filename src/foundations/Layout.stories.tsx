import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import elevation from '../../tokens/elevation.json'
import layout from '../../tokens/layout.json'

const list = { display: 'flex', flexWrap: 'wrap', gap: 24, margin: 0, padding: 0, listStyle: 'none' } as const
const box = { width: 88, height: 88, marginBottom: 8, background: 'var(--wa11y-surface-raised)' } as const

function Layout() {
  return (
    <div style={{ display: 'grid', gap: 32 }}>
      <h1>Layout</h1>
      <h2>Spacing</h2>
      <ul role="list" style={{ ...list, display: 'grid', gap: 8 }}>
        {Object.keys(layout.spacing).map((name) => (
          <li key={name} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span style={{ width: 96 }}>{`spacing/${name}`}</span>
            <span style={{ width: `var(--wa11y-spacing-${name})`, height: 16, background: 'var(--wa11y-profile-solid)' }} />
          </li>
        ))}
      </ul>
      <h2>Corners</h2>
      <ul role="list" style={list}>
        {Object.keys(layout.radius).map((name) => (
          <li key={name}>
            <div style={{ ...box, border: '1px solid var(--wa11y-border-control)', borderRadius: `var(--wa11y-radius-${name})` }} />
            {`radius/${name}`}
          </li>
        ))}
      </ul>
      <h2>Elevation</h2>
      <ul role="list" style={list}>
        {Object.keys(elevation.elevation).map((name) => (
          <li key={name}>
            <div style={{ ...box, borderRadius: 8, boxShadow: `var(--wa11y-elevation-${name})` }} />
            {`Elevation ${name}`}
          </li>
        ))}
      </ul>
      <h2>Focus ring</h2>
      <p style={{ margin: 0 }}>
        Press Tab: <a href="#focus" style={{ color: 'inherit' }}>this link gets the ring</a>
      </p>
    </div>
  )
}

const meta = preview.meta({
  title: 'Foundations/Layout',
  component: Layout,
})

export const SpacingCornersAndFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const link = canvas.getByRole('link')
    await expect(link).toHaveFocus()
    const { outlineWidth, outlineOffset } = getComputedStyle(link)
    await expect([outlineWidth, outlineOffset]).toEqual(['3px', '2px'])
  },
})
