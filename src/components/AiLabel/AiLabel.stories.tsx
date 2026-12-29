import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { pictures } from '../Card/example-picture'
import { AiLabel } from './AiLabel'

const meta = preview.meta({
  title: 'Components/AI/AI Label',
  component: AiLabel,
})

/** Screen readers read it as one phrase, "AI generated". It is not a button. */
export const Generated = meta.story({
  play: async ({ canvasElement, userEvent }) => {
    await expect(canvasElement.querySelector('.wa11y-ai-label')).toHaveTextContent('AI generated')
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
})

/** A person made it, and AI changed part of it. */
export const Edited = meta.story({ args: { type: 'edited' } })

/** AI proposes it, and nobody checked it yet. */
export const Suggestion = meta.story({ args: { type: 'suggestion' } })

/** The label has its own background, so people can read it over any picture. The caption says it too. */
export const OnAPicture = meta.story({
  render: () => (
    <figure style={{ maxWidth: 400, margin: 0, color: 'var(--wa11y-text-primary)' }}>
      <div style={{ position: 'relative' }}>
        <img
          src={pictures.hills}
          alt="Green hills under a pale sky"
          style={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', insetBlockStart: 12, insetInlineStart: 12 }}>
          <AiLabel />
        </div>
      </div>
      <figcaption style={{ marginBlockStart: 8 }}>Green hills. Picture made with AI.</figcaption>
    </figure>
  ),
})

export const Dark = meta.story({
  globals: { theme: 'dark' },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <AiLabel />
      <AiLabel type="edited" />
      <AiLabel type="suggestion" />
    </div>
  ),
})
