import { Children, useId, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Button } from '../Button/Button'
import { FieldMessage } from '../FieldMessage/FieldMessage'
import { Icon } from '../Icon/Icon'
import { toBytes, type FileSize } from './file-size'

type Reason = 'type' | 'size' | 'count'

export interface FileUploadProps {
  label: string
  /** The accepted types and size, such as "PDF, DOCX or PNG, up to 10 MB each". */
  helperText: string
  /** Receives the files that fit the rules. Your app uploads them and shows a FileItem for each. */
  onAdd: (files: File[]) => void
  /** One FileItem for each file. */
  children?: ReactNode
  /** The accepted types, such as ".pdf,.docx,image/*". Dropped files are checked too. */
  accept?: string
  /** The largest size of one file, such as "10MB". */
  maxSize?: FileSize
  /** People can add more than one file at a time. */
  multiple?: boolean
  /** Say how to fix it, such as "Error: choose at least one file". */
  error?: string
  /** Shows "(required)". Your form checks it, and shows an error if it is missing. */
  required?: boolean
  /** Dragging is an extra. The button is always there. */
  dragAndDrop?: boolean
  buttonText?: string
  dropText?: string
  dragOverText?: string
  /** The error for a file that does not fit the rules. */
  rejectedText?: (file: File, reason: Reason) => string
  /** Lets an ErrorSummary link to the button. */
  id?: string
}

function isAccepted(file: File, accept: string) {
  const name = file.name.toLowerCase()
  const types = accept.split(',').map((type) => type.trim().toLowerCase()).filter(Boolean)
  return (
    types.length === 0 ||
    types.some((type) => {
      if (type.startsWith('.')) return name.endsWith(type)
      if (type.endsWith('/*')) return file.type.startsWith(type.slice(0, -1))
      return file.type === type
    })
  )
}

/** Lets people add files, by choosing them or by dragging them in. */
export function FileUpload({
  label,
  helperText,
  onAdd,
  children,
  accept = '',
  maxSize,
  multiple = false,
  error,
  required = false,
  dragAndDrop = true,
  buttonText = multiple ? 'Choose files' : 'Choose a file',
  dropText = multiple ? 'Drag files here, or' : 'Drag a file here, or',
  dragOverText = multiple ? 'Drop your files to add them' : 'Drop your file to add it',
  rejectedText = (file, reason) =>
    ({
      type: `Error: ${file.name} is not an accepted type. Choose a file that ends in ${accept.split(',').join(', ')}`,
      size: `Error: ${file.name} is too large. Choose a file up to ${maxSize?.replace(/(?=[KMG]B)/, ' ')}`,
      count: `Error: ${file.name} was not added. Choose one file only`,
    })[reason],
  id,
}: FileUploadProps) {
  const generatedId = useId()
  const buttonId = id ?? generatedId
  const labelId = `${buttonId}-label`
  const helperId = `${buttonId}-helper`
  const errorId = `${buttonId}-error`
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [rejected, setRejected] = useState<string[]>([])
  const errors = error ? [error, ...rejected] : rejected

  function add(list: FileList) {
    const accepted: File[] = []
    const messages: string[] = []
    for (const file of list) {
      const reason: Reason | false =
        (!isAccepted(file, accept) && 'type') ||
        (maxSize !== undefined && file.size > toBytes(maxSize) && 'size') ||
        (!multiple && accepted.length > 0 && 'count')
      if (reason) messages.push(rejectedText(file, reason))
      else accepted.push(file)
    }
    setRejected(messages)
    if (accepted.length) onAdd(accepted)
  }

  const dragProps = {
    onDragOver: (event: DragEvent) => {
      if (!event.dataTransfer.types.includes('Files')) return
      event.preventDefault()
      setDragOver(true)
    },
    onDragLeave: (event: DragEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false)
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      setDragOver(false)
      add(event.dataTransfer.files)
    },
  }

  return (
    <div className="wa11y-file-upload" data-status={errors.length ? 'error' : undefined}>
      <span id={labelId} className="wa11y-file-upload-label">
        {label}
        {required && <span className="wa11y-field-hint"> (required)</span>}
      </span>
      <FieldMessage id={helperId}>{helperText}</FieldMessage>
      <div
        className="wa11y-file-upload-zone"
        data-drag-over={dragOver || undefined}
        {...(dragAndDrop && dragProps)}
      >
        <Icon name="upload" size={32} />
        {dragAndDrop && <span>{dragOver ? dragOverText : dropText}</span>}
        <Button
          id={buttonId}
          type="secondary"
          status="neutral"
          aria-describedby={[labelId, helperId, errors.length && errorId].filter(Boolean).join(' ')}
          onClick={() => inputRef.current?.click()}
        >
          {buttonText}
        </Button>
        {/* The button opens this native file picker. */}
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={accept || undefined}
          multiple={multiple}
          onChange={(event) => {
            if (event.target.files) add(event.target.files)
            // So the same file can be chosen again after it was deleted.
            event.target.value = ''
          }}
        />
      </div>
      {errors.length > 0 && (
        <div id={errorId} className="wa11y-file-upload-errors">
          {errors.map((message) => (
            <FieldMessage key={message} status="error">{message}</FieldMessage>
          ))}
        </div>
      )}
      {Children.count(children) > 0 && (
        <ul role="list" className="wa11y-file-upload-list" aria-labelledby={labelId}>
          {children}
        </ul>
      )}
      <span role="status" className="wa11y-visually-hidden">
        {rejected.join('. ')}
      </span>
    </div>
  )
}
