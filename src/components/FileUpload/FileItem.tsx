import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FieldMessage } from '../FieldMessage/FieldMessage'
import { IconButton } from '../IconButton/IconButton'
import { formatFileSize } from './file-size'

const defaultLabels = {
  cancel: 'Cancel',
  retry: 'Try again:',
  share: 'Share',
  download: 'Download',
  delete: 'Delete',
  uploading: 'Uploading',
  uploaded: 'Uploaded',
}

export interface FileItemProps {
  /** The file name with its ending, such as "portfolio-2026.pdf". */
  name: string
  /** A number of bytes, such as `file.size`, or your own text. */
  size: number | string
  status: 'uploading' | 'uploaded' | 'error'
  /** How much is uploaded, from 0 to 100. Leave it out when you do not know. */
  progress?: number
  /** Shown when the status is "error". Say what happened and what to do. */
  error?: string
  /** Each button shows only when you give its action. Leave out onDelete for a read only file. */
  onCancel?: () => void
  onRetry?: () => void
  onShare?: () => void
  onDownload?: () => void
  onDelete?: () => void
  /** The words of the buttons and statuses. The file name is added to each button. */
  labels?: Partial<typeof defaultLabels>
}

/** One file in a FileUpload, with its progress and actions. */
export function FileItem({
  name,
  size,
  status,
  progress,
  error = 'Error: the upload stopped. Check your connection and try again',
  onCancel,
  onRetry,
  onShare,
  onDownload,
  onDelete,
  labels,
}: FileItemProps) {
  const text = { ...defaultLabels, ...labels }
  const itemRef = useRef<HTMLLIElement>(null)
  const hadFocus = useRef(false)
  const lastStatus = useRef(status)
  const [announcement, setAnnouncement] = useState('')
  const percent = progress === undefined ? undefined : Math.round(Math.min(Math.max(progress, 0), 100))
  const type = name.includes('.') ? name.split('.').pop()!.toUpperCase() : ''

  // Announce the end of an upload, but not every percent.
  useEffect(() => {
    if (status === lastStatus.current) return
    lastStatus.current = status
    const message = { uploading: '', uploaded: text.uploaded, error }[status]
    setAnnouncement(message && `${name}, ${message}`)
  }, [status, name, error, text.uploaded])

  // The buttons change with the status. If the focused one is gone, go to the first one.
  useLayoutEffect(() => {
    const item = itemRef.current
    if (hadFocus.current && !item?.contains(document.activeElement)) {
      item?.querySelector('button')?.focus()
    }
  }, [status])

  // After deleting, focus goes to the next file, or back to Choose files.
  useLayoutEffect(() => {
    const item = itemRef.current
    return () => {
      if (!item?.contains(document.activeElement)) return
      const next =
        item.nextElementSibling?.querySelector('button') ??
        item.closest('.wa11y-file-upload')?.querySelector('button')
      next?.focus()
    }
  }, [])

  const actions = [
    status === 'uploading' && ({ icon: 'close', label: text.cancel, onClick: onCancel } as const),
    status === 'error' && ({ icon: 'refresh', label: text.retry, onClick: onRetry } as const),
    status === 'uploaded' && ({ icon: 'share', label: text.share, onClick: onShare } as const),
    status === 'uploaded' &&
      ({ icon: 'download', label: text.download, onClick: onDownload } as const),
    status !== 'uploading' && ({ icon: 'delete', label: text.delete, onClick: onDelete } as const),
  ].filter((action) => action && action.onClick !== undefined)

  return (
    <li
      ref={itemRef}
      className="wa11y-file-item"
      data-status={status}
      onFocus={() => (hadFocus.current = true)}
      onBlur={() => (hadFocus.current = false)}
    >
      <div className="wa11y-file-item-row">
        {type && (
          <span className="wa11y-file-item-type" aria-hidden="true">
            {type}
          </span>
        )}
        <div className="wa11y-file-item-text">
          <span className="wa11y-file-item-name">{name}</span>
          <span className="wa11y-file-item-size">
            {typeof size === 'number' ? formatFileSize(size) : size}
          </span>
        </div>
        <div className="wa11y-file-item-actions">
          {actions.map(
            (action) =>
              action && (
                <IconButton
                  key={action.icon}
                  type="ghost"
                  icon={action.icon}
                  aria-label={`${action.label} ${name}`}
                  onClick={action.onClick}
                />
              ),
          )}
        </div>
      </div>
      {status === 'uploading' && (
        <>
          <div
            role="progressbar"
            className="wa11y-file-item-progress"
            aria-label={`${text.uploading} ${name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <span style={{ width: `${percent ?? 0}%` }} />
          </div>
          <p className="wa11y-file-item-size">
            {text.uploading}
            {percent !== undefined && `, ${percent}%`}
          </p>
        </>
      )}
      {status === 'uploaded' && <FieldMessage status="success">{text.uploaded}</FieldMessage>}
      {status === 'error' && <FieldMessage status="error">{error}</FieldMessage>}
      <span role="status" className="wa11y-visually-hidden">
        {announcement}
      </span>
    </li>
  )
}
