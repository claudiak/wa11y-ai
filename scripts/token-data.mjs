// Reads tokens/*.json, which hold the variables of the wA11y UI Kit in Figma.
import { readFileSync } from 'node:fs'

const read = (name) =>
  JSON.parse(readFileSync(new URL(`../tokens/${name}.json`, import.meta.url), 'utf8'))

/** Flattens a token file into [['surface/default', { $type, $value }], …]. */
function flatten(node, path = []) {
  return Object.entries(node).flatMap(([key, value]) => {
    if (key.startsWith('$')) return []
    return '$value' in value
      ? [[[...path, key].join('/'), value]]
      : flatten(value, [...path, key])
  })
}

export const load = (name) => flatten(read(name))
export const profiles = ['public', 'logged-in', 'admin', 'neutral']
