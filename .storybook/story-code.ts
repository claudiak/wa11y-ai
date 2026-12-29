/**
 * The code behind "Show code" in the docs. Storybook only gives the last line of an example,
 * such as `<Poses />`, and nothing at all for some of them. This adds the parts of the story
 * file that the example uses, so people can copy code that works.
 *
 * It reads the text of the file, so it needs the format of this project: every top-level
 * statement starts at the beginning of a line, and options of a story have 2 spaces.
 */
const files = import.meta.glob<string>('../src/**/*.stories.tsx', { query: '?raw', import: 'default' })

interface Statement {
  name: string
  text: string
}

const wordsIn = (code: string) => new Set(code.match(/[A-Za-z_$][\w$]*/g))
const simple = (name: string) => name.replace(/[^a-z0-9]/gi, '').toLowerCase()

/** Cuts a file into its top-level statements. A comment belongs to the statement after it. */
function getStatements(file: string) {
  const statements: Statement[] = []
  let lines: string[] = []
  let inComment = false
  const finish = () => {
    const text = lines.join('\n').trim()
    const name = /^(?:export )?(?:const|let|function|interface|type|class) (\w+)/m.exec(text)?.[1] ?? ''
    if (text) statements.push({ name, text })
    lines = []
  }
  for (const line of file.split('\n')) {
    const isComment = /^(\/\*\*|\/\/)/.test(line)
    if (isComment && !inComment) finish()
    else if (/^(import|export|const|let|function|interface|type|class)\b/.test(line) && !inComment) finish()
    inComment = isComment || (inComment && /^ \*/.test(line))
    lines.push(line)
  }
  finish()
  return statements
}

/** The `render` option of a story, or of the story it extends. */
function getRender(statements: Statement[], story: Statement): string | undefined {
  const inline = /[{,] render: (.+?) \}\)$/.exec(story.text)?.[1]
  if (inline) return inline
  const lines = story.text.split('\n')
  const start = lines.findIndex((line) => line.startsWith('  render: '))
  if (start >= 0) {
    const length = lines.slice(start + 1).findIndex((line) => /^( {2}[\w/]|\})/.test(line))
    return lines
      .slice(start, start + 1 + length)
      .map((line) => line.slice(2))
      .join('\n')
      .replace('render: ', '')
      .replace(/,$/, '')
  }
  const parent = /= (\w+)\.extend\(/.exec(story.text)?.[1]
  const parentStory = statements.find(({ name }) => name === parent)
  return parentStory && getRender(statements, parentStory)
}

function getImports(statements: Statement[], code: string) {
  const used = wordsIn(code)
  return statements.flatMap(({ text }) => {
    const [, isType, main, named, from] = /^import (type )?(\w+)?(?:, )?(?:\{([\s\S]*)\})? ?from '(.+)'$/m.exec(text) ?? []
    if (!from || from === 'storybook/test' || from.endsWith('.storybook/preview')) return []
    const names = (named ?? '')
      .split(',')
      .map((name) => name.trim())
      .filter((name) => used.has(name.split(' ').at(-1)!))
    const parts = [main && used.has(main) && main, names.length > 0 && `{ ${names.join(', ')} }`].filter(Boolean)
    return parts.length ? [`import ${isType ?? ''}${parts.join(', ')} from '${from}'`] : []
  })
}

export async function getStoryCode(code: string, { id, parameters }: { id: string; parameters: Record<string, unknown> }) {
  const file = await files[String(parameters.fileName).replace(/^\.\//, '../')]?.()
  if (!file) return code

  const statements = getStatements(file)
  const isStory = ({ text }: Statement) => /^export const \w+ = \w+\.(story|extend)\(/m.test(text)
  const story = statements.find((item) => isStory(item) && simple(item.name) === simple(id.split('--')[1]))
  if (!story) return code

  let example = code.replace(/^import [\s\S]*? from .+$/gm, '').trim()
  // Storybook found no code, or only the story itself.
  if (!example || /^(export const \w+ = )?\w+\.(story|extend)\(/.test(example)) {
    const render = getRender(statements, story)
    if (!render) return code
    example = render.startsWith('function') ? render : `const ${story.name} = ${render}`
    if (/^(const \w+ = |function \w+)\((args\b|\{)/.test(example)) example = `// Give it the props of the component.\n${example}`
  }

  const parts = new Set<Statement>()
  const local = statements.filter((item) => item.name && item.name !== 'meta' && !isStory(item) && !item.text.startsWith('import'))
  const add = (text: string) => {
    const used = wordsIn(text)
    for (const item of local) {
      if (parts.has(item) || !used.has(item.name)) continue
      parts.add(item)
      add(item.text)
    }
  }
  add(example)

  const body = [...local.filter((item) => parts.has(item)).map(({ text }) => text), example]
    .join('\n\n')
    // In a story this records the calls. In an app, it is your own function.
    .replace(/\bfn\(\)/g, '() => {}')
  return [getImports(statements, body).join('\n'), body].filter(Boolean).join('\n\n')
}
