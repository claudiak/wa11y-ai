import { useEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Alert } from '../components/Alert/Alert'
import { AvatarListing } from '../components/Avatar/AvatarListing'
import { photos } from '../components/Avatar/example-photo'
import { Button } from '../components/Button/Button'
import { ProgressBar } from '../components/ProgressBar/ProgressBar'
import { Skeleton } from '../components/Skeleton/Skeleton'
import { Spinner } from '../components/Spinner/Spinner'

const areaStyle = { display: 'grid', gap: 16, maxWidth: 526 } as const
const listStyle = { display: 'grid', gap: 16, margin: 0, padding: 0, listStyle: 'none' } as const

const people = [
  { name: 'Ada Holm', description: 'Designer', photo: photos.ada },
  { name: 'Elio Baptiste', description: 'Developer', photo: photos.elio },
  { name: 'Luna Prado', description: 'Researcher', photo: photos.luna },
]

/** Runs a function later, and forgets it when the example leaves the page. */
function useLater() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const stop = () => timers.current.splice(0).forEach(clearTimeout)
  useEffect(() => stop, [])
  return {
    later: (ms: number, run: () => void) => {
      timers.current.push(setTimeout(run, ms))
    },
    stop,
  }
}

function PeopleExample() {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2500)
    return () => clearTimeout(timer)
  }, [loading])

  return (
    <div style={areaStyle}>
      <Skeleton type="avatar-listing" count={3} label="Loading people" loading={loading} resultMessage="3 people loaded">
        <ul role="list" style={listStyle}>
          {people.map((person) => (
            <li key={person.name}><AvatarListing {...person} /></li>
          ))}
        </ul>
      </Skeleton>
      <div>
        <Button type="secondary" onClick={() => setLoading(true)}>Load again</Button>
      </div>
    </div>
  )
}

function SmallAreaExample() {
  const [status, setStatus] = useState<'start' | 'waiting' | 'slow' | 'done'>('start')
  const { later, stop } = useLater()

  function show() {
    stop()
    setStatus('waiting')
    // Under one second, a spinner is only a flash. So it waits.
    later(1000, () => setStatus('slow'))
    later(3000, () => setStatus('done'))
  }

  return (
    <div style={areaStyle}>
      <div>
        <Button onClick={show}>Show your files</Button>
      </div>
      <Spinner label="Loading your files" loading={status === 'slow'} resultMessage={status === 'done' ? '2 files loaded' : ''} />
      {status === 'done' && (
        <ul role="list" style={listStyle}>
          <li>Budget 2026</li>
          <li>Holiday plans</li>
        </ul>
      )}
    </div>
  )
}

const total = 6

function UploadExample() {
  const [done, setDone] = useState<number>()
  const [result, setResult] = useState('')
  const uploadRef = useRef<HTMLButtonElement>(null)
  const { later, stop } = useLater()
  const isUploading = done !== undefined && done < total

  function upload() {
    setResult('')
    setDone(0)
    for (let file = 1; file <= total; file++) later(file * 700, () => setDone(file))
  }

  function cancel() {
    stop()
    setDone(undefined)
    setResult('Upload canceled')
    // Cancel is gone now.
    uploadRef.current?.focus()
  }

  return (
    <div style={areaStyle}>
      {done !== undefined && (
        <ProgressBar
          label="Uploading files"
          value={(done / total) * 100}
          helperText={`${done} of ${total} files`}
          completeMessage={`${total} files uploaded`}
        />
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Button ref={uploadRef} loading={isUploading} resultMessage={result} onClick={upload}>
          {isUploading ? 'Uploading' : `Upload ${total} files`}
        </Button>
        {isUploading && <Button type="secondary" onClick={cancel}>Cancel upload</Button>}
      </div>
    </div>
  )
}

function EmptyExample() {
  const [files, setFiles] = useState<string[]>([])
  return (
    <div style={areaStyle}>
      {files.length === 0 ? (
        <p style={{ margin: 0 }}>You have no files yet. Files you add will appear here.</p>
      ) : (
        <ul role="list" style={listStyle}>{files.map((file) => <li key={file}>{file}</li>)}</ul>
      )}
      <div>
        <Button onClick={() => setFiles([...files, `File ${files.length + 1}`])}>Add a file</Button>
      </div>
      <span role="status" className="wa11y-visually-hidden">
        {files.length > 0 && `${files.at(-1)} was added`}
      </span>
    </div>
  )
}

function FailedExample() {
  const [status, setStatus] = useState<'loading' | 'failed' | 'trying' | 'done'>('loading')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { later } = useLater()
  const files = ['Budget 2026', 'Holiday plans', ...(status === 'done' ? ['Team photos', 'Travel list'] : [])]

  useEffect(() => {
    const timer = setTimeout(() => setStatus('failed'), 1500)
    return () => clearTimeout(timer)
  }, [])

  // The Alert, with the pressed button, is gone. Focus goes to the list.
  useEffect(() => {
    if (status === 'done') headingRef.current?.focus()
  }, [status])

  function tryAgain() {
    setStatus('trying')
    later(1500, () => setStatus('done'))
  }

  return (
    <div style={areaStyle}>
      <h2 ref={headingRef} tabIndex={-1} className="wa11y-h3" style={{ width: 'fit-content' }}>Your files</h2>
      <ul role="list" style={listStyle}>{files.map((file) => <li key={file}>{file}</li>)}</ul>
      <Spinner label="Loading more files" loading={status === 'loading'} resultMessage={status === 'done' ? '4 files loaded' : ''} />
      <Alert
        open={status === 'failed' || status === 'trying'}
        status="destructive"
        title="Your files did not load"
        description="Check your connection and try again."
        action={
          <Button type="secondary" loading={status === 'trying'} onClick={tryAgain}>
            {status === 'trying' ? 'Trying again' : 'Try again'}
          </Button>
        }
      />
    </div>
  )
}

const meta = preview.meta({
  title: 'Recipes/Load content',
  component: PeopleExample,
})

const slow = { timeout: 7000 }

/** For content with a known shape. Screen readers hear when loading starts and ends, and focus stays where it is. */
export const WithSkeleton = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Loading people')).toHaveRole('status')
    await waitFor(() => expect(canvas.getByText('3 people loaded')).toHaveRole('status'), slow)
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
  },
})

/** For one small area. Under one second nothing shows. Then the text names what is loading. */
export const WithSpinner = meta.story({
  render: () => <SmallAreaExample />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Show your files' })
    await userEvent.click(button)
    await expect(canvas.queryByText('Loading your files')).toBeNull()
    await expect(await canvas.findByText('Loading your files', undefined, slow)).toBeVisible()
    const result = await canvas.findByText('2 files loaded', undefined, slow)
    await expect(result.closest('[role="status"]')).toBeInTheDocument()
    await expect(button).toHaveFocus()
  },
})

/** For waits over 10 seconds. People see how much is left, and can stop it. */
export const WithProgressBar = meta.story({
  render: () => <UploadExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Upload 6 files' }))
    await expect(await canvas.findByText('1 of 6 files', undefined, slow)).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel upload' }))
    await expect(canvas.getByRole('button', { name: 'Upload 6 files' })).toHaveFocus()
    await expect(await canvas.findByText('Upload canceled')).toHaveRole('status')

    await userEvent.keyboard('{Enter}')
    await expect(await canvas.findByText('6 files uploaded', undefined, slow)).toBeVisible()
  },
})

/** Say it is empty, not broken, and offer the next step. */
export const NothingToShow = meta.story({
  render: () => <EmptyExample />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/You have no files yet/)).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Add a file' })).toBeVisible()
  },
})

/** The files that were already on the page stay. The Alert says what to do. */
export const ItFailed = meta.story({
  render: () => <FailedExample />,
  play: async ({ canvas }) => {
    const title = await canvas.findByText('Your files did not load', undefined, slow)
    await expect(title.closest('[role="alert"]')).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  },
})

/** Press Try again. When it works, the Alert goes away and focus moves to the list. */
export const TryAgain = meta.story({
  render: () => <FailedExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Try again' }, slow))
    await expect(await canvas.findByRole('button', { name: 'Trying again' })).toHaveFocus()
    await waitFor(() => expect(canvas.getByRole('heading', { name: 'Your files' })).toHaveFocus(), slow)
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4)
    await expect(canvas.getByText('4 files loaded').closest('[role="status"]')).toBeInTheDocument()
  },
})

export const ItFailedDark = ItFailed.extend({ globals: { theme: 'dark' } })
