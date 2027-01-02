import { useId, useImperativeHandle, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { FieldMessage } from '../FieldMessage/FieldMessage'
import { Icon } from '../Icon/Icon'
import { IconButton } from '../IconButton/IconButton'
import type { AiStatusValue } from '../AiStatus/poses'
import { PromptHelper } from './PromptHelper'

export interface PromptFieldProps {
  /** Always visible. The example text is never the label. */
  label?: string
  /** What people wrote. */
  value: string
  onChange: (value: string) => void
  /** People pressed Send, or Enter. Empty `value` here. Focus stays in the field. */
  onSend: (value: string) => void
  /**
   * What the AI is doing. It shows Ally behind the field, with the status in words. Use it
   * once in a page. Without it, there is only the field.
   */
  status?: AiStatusValue
  /** Your own words for the status. */
  statusMessage?: ReactNode
  /** The complete answer, as plain text. With status "ready", screen readers hear it once. */
  answer?: string
  /** An example, such as "For example, how do I add a caption?". */
  placeholder?: string
  /** One line under the field. */
  helperText?: string
  /**
   * The AI is working. Send becomes Stop answer in the same place, and people can still write.
   * It follows `status`, so you only need it without one.
   */
  writing?: boolean
  onStop?: () => void
  /**
   * Your own error, about what people wrote. An empty question already has one. When the AI
   * fails, say it in the chat, not here.
   */
  error?: string
  /** Shows the plus, and gets the files people choose. Show their names with `files`. */
  onAddFiles?: (files: File[]) => void
  /** Such as "image/*". */
  acceptedFiles?: string
  /** The names of the files that go with the question. */
  files?: string[]
  onRemoveFile?: (index: number) => void
  /** Shows the microphone. Turning speech into text is up to your app. */
  onListeningChange?: (listening: boolean) => void
  /** The microphone is on. Only start it when people press the button. */
  listening?: boolean
  /** Every other word, for another language. */
  words?: Partial<typeof defaultWords>
  /** The textarea element, for example to move focus to it. */
  ref?: Ref<HTMLTextAreaElement>
}

const defaultWords = {
  helperText: 'Enter sends. Shift and Enter adds a new line.',
  helperWriting: 'You can write your next question now.',
  helperListening: 'Press the microphone again to stop listening.',
  emptyError: 'Error: write a question first',
  notYet: 'Wait for this answer or stop it, then send your question.',
  send: 'Send',
  stop: 'Stop answer',
  addFile: 'Add a file',
  removeFile: (name: string) => `Remove ${name}`,
  fileAdded: (names: string) => `${names} added`,
  fileRemoved: (name: string) => `${name} removed`,
  speak: 'Speak your question',
  stopListening: 'Stop listening',
  listening: 'Listening. Say your question',
  listeningStarted: 'Listening',
  listeningStopped: 'Stopped listening',
}

/**
 * Where people write a question for an AI. Enter sends, and Shift and Enter adds a new line.
 * Send is never turned off: with an empty field, it says what is missing. For other long
 * text, use TextArea.
 */
export function PromptField({
  label = 'Ask a question',
  value,
  onChange,
  onSend,
  status,
  statusMessage,
  answer,
  placeholder,
  helperText,
  writing = status === 'thinking' || status === 'writing' || status === 'taking-longer',
  onStop,
  error,
  onAddFiles,
  acceptedFiles,
  files = [],
  onRemoveFile,
  onListeningChange,
  listening = false,
  words,
  ref,
}: PromptFieldProps) {
  const text = { ...defaultWords, ...words }
  const id = useId()
  const field = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const [isEmptyError, setIsEmptyError] = useState(false)
  const [triedWhileWriting, setTriedWhileWriting] = useState(false)
  // A new key makes screen readers hear the same words again.
  const [announcement, setAnnouncement] = useState({ key: 0, words: '' })
  const announce = (next: string) => setAnnouncement(({ key }) => ({ key: key + 1, words: next }))
  useImperativeHandle(ref, () => field.current!, [])

  const shownError = error ?? (isEmptyError ? text.emptyError : undefined)
  const helper = listening
    ? text.helperListening
    : writing
      ? triedWhileWriting
        ? text.notYet
        : text.helperWriting
      : (helperText ?? text.helperText)

  function send() {
    field.current?.focus()
    if (writing) {
      setTriedWhileWriting(true)
      return announce(text.notYet)
    }
    if (!value.trim()) {
      setIsEmptyError(true)
      return announce(text.emptyError)
    }
    setTriedWhileWriting(false)
    onSend(value.trim())
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // With a Japanese, Chinese or Korean keyboard, Enter also chooses a character.
    // Safari ends the choice first, and only the old key code 229 still shows it.
    const isChoosing = event.nativeEvent.isComposing || event.keyCode === 229
    if (event.key !== 'Enter' || event.shiftKey || isChoosing) return
    event.preventDefault()
    // Holding Enter does not send twice.
    if (!event.repeat) send()
  }

  const promptField = (
    <div className="wa11y-prompt-field">
      <div
        className="wa11y-prompt-field-box"
        data-error={shownError ? true : undefined}
        // Pressing an empty part of the box goes to the text, like in any other field.
        onMouseDown={(event) => {
          if ((event.target as Element).closest('button, label, textarea, li')) return
          event.preventDefault()
          field.current?.focus()
        }}
      >
        <div className="wa11y-prompt-field-words">
          <label htmlFor={id}>{label}</label>
          {/* The copy of the text in CSS makes the field grow with it. */}
          <div className="wa11y-prompt-field-grow" data-text={value || placeholder}>
            <textarea
              ref={field}
              id={id}
              rows={1}
              value={value}
              placeholder={placeholder}
              enterKeyHint="send"
              aria-invalid={shownError ? true : undefined}
              aria-describedby={`${id}-help`}
              onKeyDown={handleKeyDown}
              onChange={(event) => {
                setIsEmptyError(false)
                onChange(event.target.value)
              }}
            />
          </div>
        </div>
        {files.length > 0 && (
          <ul role="list" className="wa11y-prompt-field-files">
            {files.map((name, index) => (
              <li key={`${index} ${name}`}>
                <span>{name}</span>
                {onRemoveFile && (
                  <IconButton
                    type="ghost"
                    icon="close"
                    aria-label={text.removeFile(name)}
                    onClick={() => {
                      field.current?.focus()
                      onRemoveFile(index)
                      announce(text.fileRemoved(name))
                    }}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
        {listening && (
          <p className="wa11y-prompt-field-listening">
            <Icon name="microphone" size={20} />
            {text.listening}
          </p>
        )}
        <div className="wa11y-prompt-field-actions">
          {onAddFiles && (
            <>
              <input
                ref={picker}
                type="file"
                multiple
                hidden
                accept={acceptedFiles}
                onChange={(event) => {
                  const chosen = [...(event.target.files ?? [])]
                  // So people can choose the same file again after removing it.
                  event.target.value = ''
                  if (chosen.length === 0) return
                  onAddFiles(chosen)
                  announce(text.fileAdded(chosen.map((file) => file.name).join(', ')))
                }}
              />
              <IconButton
                type="ghost"
                icon="add"
                aria-label={text.addFile}
                onClick={() => picker.current?.click()}
              />
            </>
          )}
          <div className="wa11y-prompt-field-end">
            {onListeningChange && (
              <IconButton
                type={listening ? 'secondary' : 'ghost'}
                icon="microphone"
                aria-label={listening ? text.stopListening : text.speak}
                onClick={() => {
                  onListeningChange(!listening)
                  announce(listening ? text.listeningStopped : text.listeningStarted)
                }}
              />
            )}
            <IconButton
              icon={writing ? 'stop' : 'arrow-upward'}
              aria-label={writing ? text.stop : text.send}
              onClick={() => {
                if (!writing) return send()
                // Stop becomes Send, so focus goes to the field. A second press can't send.
                field.current?.focus()
                setTriedWhileWriting(false)
                onStop?.()
              }}
            />
          </div>
        </div>
      </div>
      {/* Always one line, so nothing jumps. */}
      <FieldMessage id={`${id}-help`} status={shownError ? 'error' : undefined}>
        {shownError ?? helper}
      </FieldMessage>
      <span role="status" className="wa11y-visually-hidden">
        {announcement.words && <span key={announcement.key}>{announcement.words}</span>}
      </span>
    </div>
  )

  if (!status) return promptField

  return (
    <PromptHelper status={status} message={statusMessage} answer={answer}>
      {promptField}
    </PromptHelper>
  )
}
