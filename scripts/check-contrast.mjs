// Measures the color pairs the components use, in every theme and state.
// Run: npm run check:contrast
import { load } from './token-data.mjs'

const primitives = load('primitives')
const failures = []
let count = 0

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

for (const theme of ['light', 'dark']) {
  const tokens = new Map([...primitives, ...load(`theme.${theme}`)])
  const color = (path) => {
    const value = tokens.get(path).$value
    return value.startsWith('{') ? color(value.slice(1, -1).replaceAll('.', '/')) : value
  }
  const check = (front, back, minimum) => {
    const [a, b] = [luminance(color(front)), luminance(color(back))].sort((x, y) => y - x)
    const ratio = (a + 0.05) / (b + 0.05)
    count += 1
    if (ratio < minimum) {
      failures.push(`${theme}: ${front} on ${back} is ${ratio.toFixed(2)}:1, needs ${minimum}:1`)
    }
  }

  const roles = [
    'profile-public', 'profile-logged-in', 'profile-admin',
    'neutral', 'action', 'success', 'warning', 'destructive',
  ]
  for (const role of roles) {
    for (const state of ['solid', 'solid-hover', 'solid-pressed']) {
      check(`${role}/on-solid`, `${role}/${state}`, 4.5)
    }
    for (const back of ['surface/default', 'surface/raised', `${role}/subtle`, `${role}/subtle-pressed`]) {
      check(`${role}/text`, back, 4.5)
      check('text/primary', back, 4.5)
    }
  }
  // The bar and the track of ProgressBar.
  for (const role of ['action', 'success', 'destructive']) {
    check(`${role}/solid`, 'neutral/subtle-pressed', 3)
  }
  for (const back of ['header', 'header-hover', 'header-pressed', 'stripe']) {
    check('text/primary', `table/${back}`, 4.5)
  }
  // The selected bar of Tabs, and the bars of the compact Stepper.
  for (const role of roles.slice(0, 4)) {
    check(`${role}/text`, 'neutral/subtle-pressed', 3)
  }
  // AI Suggestion, and a message from a person in ChatMessage.
  check('ai/on-note', 'ai/note', 4.5)
  check('focus/ring', 'ai/note', 3)
  check('success/text', 'ai/note', 3)
  for (const role of roles.slice(0, 4)) check('destructive/text', `${role}/subtle`, 4.5)
  for (const surface of ['default', 'raised', 'subtle', 'accent']) {
    check('text/primary', `surface/${surface}`, 4.5)
    check('text/secondary', `surface/${surface}`, 4.5)
    check('focus/ring', `surface/${surface}`, 3)
    check('border/control', `surface/${surface}`, 3)
    check('text/link', `surface/${surface}`, 4.5)
  }
  // The focus ring on the brand color is text/on-brand, because focus/ring is black in light mode.
  check('text/on-brand', 'surface/brand', 4.5)
}

console.log(`${count} color pairs measured, ${failures.length} below the minimum`)
if (failures.length) {
  console.log(failures.join('\n'))
  process.exitCode = 1
}
