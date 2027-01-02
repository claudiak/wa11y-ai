import type { CSSProperties } from 'react'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import theme from '../../tokens/theme.light.json'
import userProfile from '../../tokens/user-profile.public.json'

type Token = { $type: string; $description?: string }
const groups = Object.entries({ ...userProfile, ...theme }) as unknown as [string, Record<string, Token>][]

function Colors() {
  return (
    <div style={{ display: 'grid', gap: 32 }}>
      <h1>Colors</h1>
      {groups
        .filter(([, tokens]) => Object.values(tokens)[0].$type === 'color')
        .map(([group, tokens]) => (
          <section key={group} style={{ display: 'grid', gap: 16 }}>
            <h2>{group}</h2>
            <ul role="list" style={{ display: 'grid', gap: 16, margin: 0, padding: 0, listStyle: 'none', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
              {Object.entries(tokens).map(([name, token]) => (
                <li key={name} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span
                    style={{
                      flex: 'none',
                      width: 48,
                      height: 48,
                      borderRadius: 'var(--wa11y-radius-8)',
                      border: '1px solid var(--wa11y-border-control)',
                      background: `var(--wa11y-${group}-${name})`,
                    }}
                  />
                  <span>
                    <strong>{`${group}/${name}`}</strong>
                    <span className="wa11y-body-sm" style={{ display: 'block' }}>{token.$description}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  )
}

const meta = preview.meta({
  title: 'Foundations/Colors',
  component: Colors,
})

/** Change Theme and User Profile in the toolbar to see the colors change. */
export const Light = meta.story()

/**
 * The focus ring is black in light mode, which is hard to see on this color. Set
 * `--wa11y-focus-ring` to `text/on-brand` on the section, and everything inside gets a white ring.
 */
export const OnTheBrandColor = meta.story({
  render: () => (
    <section
      style={{
        '--wa11y-focus-ring': 'var(--wa11y-text-on-brand)',
        padding: 24,
        background: 'var(--wa11y-surface-brand)',
        color: 'var(--wa11y-text-on-brand)',
      } as CSSProperties}
    >
      <h2 style={{ marginBlockStart: 0 }}>Accessibility starts with design</h2>
      <a href="#guide" style={{ color: 'inherit' }}>Read the guide</a>
    </section>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    const link = canvas.getByRole('link')
    await expect(link).toHaveFocus()
    await expect(getComputedStyle(link).outlineColor).toBe('rgb(255, 255, 255)')
  },
})

export const Dark = meta.story({ globals: { theme: 'dark' } })
