import { useState } from 'react'
import { expect, fireEvent, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { PromptField, type PromptFieldProps } from './PromptField'

/** Keeps the text, like your app would. */
function Example(args: PromptFieldProps) {
  const [value, setValue] = useState(args.value)
  return (
    <PromptField
      {...args}
      value={value}
      onChange={(next) => {
        setValue(next)
        args.onChange(next)
      }}
      onSend={(question) => {
        setValue('')
        args.onSend(question)
      }}
    />
  )
}

/**
 * The plus and the microphone only show when you give `onAddFiles` and `onListeningChange`.
 * Uploading the files and turning speech into text are up to your app.
 */
const meta = preview.meta({
  title: 'Components/AI/Prompt Field',
  component: PromptField,
  args: {
    status: 'waiting',
    value: '',
    placeholder: 'For example, how do I add a caption?',
    onChange: fn(),
    onSend: fn(),
  },
  render: (args) => <Example {...args} />,
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
})

/**
 * Ally stands behind the field and shows what the AI is doing, with the same in words.
 * Enter sends, Shift and Enter adds a new line, and focus stays in the field.
 */
export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Ask a question' })
    await expect(field).toHaveAccessibleDescription('Enter sends. Shift and Enter adds a new line.')
    await userEvent.click(field)
    const height = field.getBoundingClientRect().height
    await userEvent.keyboard('One{Shift>}{Enter}{/Shift}two')
    await expect(field).toHaveValue('One\ntwo')
    await expect(field.getBoundingClientRect().height).toBeGreaterThan(height)
    await expect(args.onSend).not.toHaveBeenCalled()
    await userEvent.keyboard('{Enter}')
    await expect(args.onSend).toHaveBeenCalledExactlyOnceWith('One\ntwo')
    await expect(field).toHaveValue('')
    await expect(field).toHaveFocus()
  },
})

/** Ally in each moment. In your page, use only one, and change its status. */
export const EveryStatus = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 40 }}>
      {(['waiting', 'thinking', 'writing', 'taking-longer', 'ready', 'stopped', 'error'] as const).map((status) => (
        <Example key={status} {...args} status={status} label={`Ask a question, ${status}`} />
      ))}
    </div>
  ),
})

/** Without a status, there is only the field. Use it when Ally or an AI Status is already in the page. */
export const WithoutAlly = meta.story({
  args: { status: undefined },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('img')).not.toBeInTheDocument()
  },
})

export const WithText = meta.story({ args: { value: 'How do I add a caption to a video?' } })

/** Send is never turned off. It says what is missing, and the error goes away when people write. */
export const EmptyQuestion = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('textbox')
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(field).toHaveFocus()
    await expect(field).toBeInvalid()
    await expect(field).toHaveAccessibleDescription('Error: write a question first')
    await expect(args.onSend).not.toHaveBeenCalled()
    await userEvent.keyboard('H')
    await expect(field).toBeValid()
    await userEvent.clear(field)
    await userEvent.keyboard('{Enter}')
  },
})

/** With a Japanese, Chinese or Korean keyboard, Enter also chooses a character. That never sends. */
export const ChoosingCharacters = meta.story({
  args: { value: 'かんじ' },
  play: async ({ args, canvas }) => {
    const field = canvas.getByRole('textbox')
    await fireEvent.keyDown(field, { key: 'Enter', isComposing: true })
    await fireEvent.keyDown(field, { key: 'Enter', keyCode: 229 })
    await expect(args.onSend).not.toHaveBeenCalled()
    await fireEvent.keyDown(field, { key: 'Enter', keyCode: 13 })
    await expect(args.onSend).toHaveBeenCalledOnce()
  },
})

/** Stop takes the place of Send. People can already write the next question. */
export const Writing = meta.story({
  args: { status: 'writing', onStop: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('textbox')
    await userEvent.type(field, 'And in French?{Enter}')
    await expect(args.onSend).not.toHaveBeenCalled()
    await expect(field).toHaveValue('And in French?')
    await expect(field).toHaveAccessibleDescription('Wait for this answer or stop it, then send your question.')
    await userEvent.click(canvas.getByRole('button', { name: 'Stop answer' }))
    await expect(args.onStop).toHaveBeenCalledOnce()
    await expect(field).toHaveFocus()
  },
})

function FilesExample(args: PromptFieldProps) {
  const [files, setFiles] = useState(args.files ?? [])
  return (
    <Example
      {...args}
      files={files}
      onAddFiles={(added) => setFiles([...files, ...added.map((file) => file.name)])}
      onRemoveFile={(index) => setFiles(files.filter((_, i) => i !== index))}
    />
  )
}

export const WithAFile = meta.story({
  args: { value: 'What is in this photo?', files: ['mountains.png'] },
  render: (args) => <FilesExample {...args} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove mountains.png' }))
    await expect(canvas.queryByRole('listitem')).not.toBeInTheDocument()
    await expect(canvas.getByRole('textbox')).toHaveFocus()
    await expect(canvas.getByText('mountains.png removed')).toBeInTheDocument()
    const picker = canvasElement.querySelector<HTMLInputElement>('input[type=file]')!
    await userEvent.upload(picker, new File([''], 'mountains.png', { type: 'image/png' }))
    await expect(canvas.getByRole('listitem')).toHaveTextContent('mountains.png')
    await expect(canvas.getByText('mountains.png added')).toBeInTheDocument()
  },
})

function VoiceExample(args: PromptFieldProps) {
  const [listening, setListening] = useState(args.listening)
  return <Example {...args} listening={listening} onListeningChange={setListening} />
}

/** This example only shows the design. It does not turn on your microphone. */
export const Listening = meta.story({
  args: { value: 'How do I add a caption', status: undefined, listening: true, onAddFiles: fn() },
  render: (args) => <VoiceExample {...args} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('Listening. Say your question')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Stop listening' }))
    await expect(canvas.getByText('Stopped listening')).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', { name: 'Speak your question' }))
    await expect(canvas.getByRole('button', { name: 'Stop listening' })).toHaveFocus()
  },
})

/** The field grows with the text, up to 6 lines. Then it scrolls. */
export const LongText = meta.story({
  args: { value: 'How do I add a caption to a video that is very long? '.repeat(12), onAddFiles: fn(), onListeningChange: fn() },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox')
    await expect(field.getBoundingClientRect().height).toBeLessThanOrEqual(168)
    await expect(field.scrollHeight).toBeGreaterThan(field.clientHeight)
  },
})

export const Dark = meta.story({
  globals: { theme: 'dark', profile: 'logged-in' },
  args: { files: ['mountains.png'], onRemoveFile: fn(), onAddFiles: fn(), onListeningChange: fn() },
})

export const OnAPhone = meta.story({
  globals: { viewport: { value: 'mobile1' } },
  args: { files: ['a-very-long-name-for-a-photo-of-the-mountains.png'], onRemoveFile: fn(), onAddFiles: fn(), onListeningChange: fn() },
})
