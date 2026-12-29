import { useEffect, useRef, useState } from 'react'
import { AiSuggestion, type AiSuggestionProps } from '../components/AiSuggestion/AiSuggestion'
import { Alert } from '../components/Alert/Alert'
import { Button } from '../components/Button/Button'
import { FileItem, type FileItemProps } from '../components/FileUpload/FileItem'
import { FileUpload } from '../components/FileUpload/FileUpload'
import { TextArea } from '../components/TextArea/TextArea'
import { Section } from './Section'
import { narrow, stack } from './layout'

type Item = Pick<FileItemProps, 'name' | 'size' | 'status' | 'error'>

const firstFiles: Item[] = [
  { name: 'mountains.png', size: '240 KB', status: 'uploaded' },
  { name: 'my-first-video.mp4', size: '64 MB', status: 'error', error: 'Error: the connection was lost. Try again' },
]

function YourFiles() {
  const [files, setFiles] = useState(firstFiles)
  const setStatus = (name: string, status: Item['status'], error?: string) =>
    setFiles((all) => all.map((file) => (file.name === name ? { ...file, status, error } : file)))
  const upload = (name: string) => {
    setStatus(name, 'uploading')
    setTimeout(() => {
      // Only if people did not cancel it.
      setFiles((all) => all.map((file) => (file.name === name && file.status === 'uploading' ? { ...file, status: 'uploaded' } : file)))
    }, 3000)
  }
  return (
    <FileUpload
      label="Your files"
      helperText="PNG, JPG, MP4 or PDF, up to 100 MB each"
      accept=".png,.jpg,.mp4,.pdf"
      maxSize="100MB"
      multiple
      onAdd={(added) => {
        const next = added.filter((file) => !files.some((old) => old.name === file.name))
        setFiles([...files, ...next.map(({ name, size }) => ({ name, size, status: 'uploading' as const }))])
        next.forEach((file) => upload(file.name))
      }}
    >
      {files.map((file) => (
        <FileItem
          key={file.name}
          {...file}
          onCancel={() => setStatus(file.name, 'error', 'You stopped this upload')}
          onRetry={() => upload(file.name)}
          onDownload={() => {}}
          onDelete={() => setFiles(files.filter((other) => other.name !== file.name))}
        />
      ))}
    </FileUpload>
  )
}

const suggestion = 'Mountains at sunset, with a pale sun behind the highest one.'

function AltText() {
  const [status, setStatus] = useState<AiSuggestionProps['status'] | 'off'>('off')
  const [text, setText] = useState('')
  const [tries, setTries] = useState(0)
  const before = useRef('')
  const field = useRef<HTMLTextAreaElement>(null)

  // An example, not a real AI. The second try fails, to test the error.
  useEffect(() => {
    if (status !== 'working') return
    const timer = setTimeout(() => setStatus(tries === 2 ? 'error' : 'ready'), 2500)
    return () => clearTimeout(timer)
  }, [status, tries])

  const ask = () => {
    setTries(tries + 1)
    setStatus('working')
  }
  const close = () => {
    setStatus('off')
    field.current?.focus()
  }

  return (
    <div style={{ ...stack, ...narrow }}>
      <h3 style={{ margin: 0 }}>Describe your picture</h3>
      <Button type="secondary" onClick={() => status !== 'working' && ask()}>Suggest alt text with AI</Button>
      {status !== 'off' && (
        <div style={{ width: '100%' }}>
          <AiSuggestion
            title="Suggested alt text"
            status={status}
            workingMessage="Looking at your picture"
            usedMessage="Added to your alt text. You can still change it"
            onStop={close}
            onDecline={close}
            onRetry={ask}
            onUse={() => {
              before.current = text
              setText(suggestion)
              setStatus('used')
              field.current?.focus()
            }}
            onUndo={() => {
              setText(before.current)
              setStatus('ready')
            }}
          >
            {suggestion}
          </AiSuggestion>
        </div>
      )}
      <TextArea
        ref={field}
        label="Alt text"
        helperText="Say what matters in this picture"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </div>
  )
}

export function Files() {
  const [open, setOpen] = useState(true)
  return (
    <Section id="files" title="Files">
      <div style={{ ...stack, ...narrow, justifyItems: 'stretch' }}>
        <Alert
          status="warning"
          title="Your storage is almost full"
          description="You use 4.6 GB of 5 GB. Delete files you don't need."
          open={open}
          onClose={() => setOpen(false)}
        />
        <YourFiles />
      </div>
      <AltText />
    </Section>
  )
}
