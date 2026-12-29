// Writes src/styles/tokens.css from tokens/*.json. Run: npm run tokens
import { writeFileSync } from 'node:fs'
import { load, profiles } from './token-data.mjs'

const cssName = (path) => `--wa11y-${path.replaceAll('/', '-')}`
const fallback = {
  'font-family/display': 'Georgia, serif',
  'font-family/body': 'system-ui, sans-serif',
}

// Text sizes become rem, so they follow the text size a person sets in their browser.
const isText = (path) => /^(screen|font-size|line-height)\//.test(path)

function cssValue(path, { $type, $value }) {
  if ($type === 'shadow') {
    return $value
      .map((s) => `${s.offsetX} ${s.offsetY} ${s.blur} ${s.spread} ${s.color}`)
      .join(', ')
  }
  if ($type === 'fontFamily') return `'${$value}', ${fallback[path]}`
  const alias = /^\{(.+)\}$/.exec($value)
  if (alias) return `var(${cssName(alias[1].replaceAll('.', '/'))})`
  return isText(path) ? `${parseFloat($value) / 16}rem` : $value
}

const declare = (tokens, indent = '  ') =>
  tokens.map(([path, token]) => `${indent}${cssName(path)}: ${cssValue(path, token)};`).join('\n')

// Only colors go to CSS. The logo on/off variables are for Figma.
const theme = (name, indent) =>
  declare(load(`theme.${name}`).filter(([, token]) => token.$type === 'color'), indent)

// A theme area inside a profile area needs the profile colors again, in its own theme.
// An element with its own data-profile, or a nearer profile area, takes care of itself.
const profileSelector = (name) => {
  const area = `[data-profile='${name}']`
  return `${area},\n${area} [data-theme]:not([data-profile], ${area} [data-profile] [data-theme])`
}

const small = load('layout').find(([path]) => path === 'breakpoint/sm')[1].$value

const css = `/* Made by scripts/build-tokens.mjs from tokens/*.json. Do not edit: run "npm run tokens". */

:root {
  /* Primitives: raw colors. Use Theme or User Profile tokens in components. */
${declare(load('primitives'))}

  /* Layout */
${declare(load('layout'))}

  /* Component */
${declare(load('component'))}

  /* Screen: Desktop */
${declare(load('screen.desktop'))}

  /* Typography */
${declare(load('typography'))}

  /* Elevation */
${declare(load('elevation'))}
}

/* Screen: Mobile */
@media (width < ${small}) {
  :root {
${declare(load('screen.mobile'), '    ')}
  }
}

/* Theme follows the device. Set data-theme on any element to choose one. */
:root,
[data-theme='light'] {
  color-scheme: light;
${theme('light')}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    color-scheme: dark;
${theme('dark', '    ')}
  }
}

[data-theme='dark'] {
  color-scheme: dark;
${theme('dark')}
}

/* User Profile: Public unless data-profile says otherwise. */
${profiles
  .map(
    (profile) => `${profile === 'public' ? ':root,\n' : ''}${profileSelector(profile)} {
${declare(load(`user-profile.${profile}`))}
}`,
  )
  .join('\n\n')}
`

writeFileSync(new URL('../src/styles/tokens.css', import.meta.url), css)
console.log('Wrote src/styles/tokens.css')
