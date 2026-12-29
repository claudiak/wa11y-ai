import { useEffect, useRef, useState } from 'react'
import { Alert } from '../components/Alert/Alert'
import { Button } from '../components/Button/Button'
import { Checkbox } from '../components/Checkbox/Checkbox'
import { Dialog } from '../components/Dialog/Dialog'
import { ProgressBar } from '../components/ProgressBar/ProgressBar'
import { Switch } from '../components/Switch/Switch'
import { Section } from './Section'
import { narrow, stack } from './layout'

const topics = ['New lessons', 'Messages', 'Offers']

function Emails() {
  const [on, setOn] = useState(['New lessons'])
  return (
    <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
      <legend className="wa11y-label">Emails you get</legend>
      <Checkbox
        label="All emails"
        checked={on.length === topics.length || (on.length > 0 && 'mixed')}
        onChange={(event) => setOn(event.target.checked ? topics : [])}
      />
      <div style={{ paddingInlineStart: 36 }}>
        {topics.map((topic) => (
          <Checkbox
            key={topic}
            label={topic}
            checked={on.includes(topic)}
            onChange={(event) => setOn(event.target.checked ? [...on, topic] : on.filter((other) => other !== topic))}
          />
        ))}
      </div>
    </fieldset>
  )
}

/** The first try stops in the middle, to test the error. */
function YourData() {
  const [tries, setTries] = useState(0)
  const [value, setValue] = useState<number>()
  const button = useRef<HTMLButtonElement>(null)
  const failed = tries === 1 && value === 60
  const running = value !== undefined && value < 100 && !failed
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setValue(value + 20), 700)
    return () => clearTimeout(timer)
  }, [running, value])
  const begin = () => {
    setTries(tries + 1)
    setValue(0)
  }
  return (
    <div style={{ ...stack, ...narrow }}>
      <h3 style={{ margin: 0 }}>Your data</h3>
      <Button ref={button} type="secondary" leadingIcon="download" onClick={() => !running && begin()}>Prepare a copy of my data</Button>
      {value !== undefined && (
        <div style={{ width: '100%' }}>
          <ProgressBar
            label="Preparing your data"
            value={value}
            completeMessage="Your copy is ready"
            error={failed ? 'Error: it stopped in the middle' : undefined}
          />
        </div>
      )}
      <Alert
        status="destructive"
        title="We could not prepare your data"
        description="Nothing is lost. Try again."
        open={failed}
        action={
          <Button
            type="secondary"
            status="destructive"
            onClick={() => {
              // This alert goes away, so focus moves to the first button.
              button.current?.focus()
              begin()
            }}
          >
            Try again
          </Button>
        }
      />
    </div>
  )
}

function Leave() {
  const [open, setOpen] = useState(false)
  const [left, setLeft] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)
  return (
    <div style={{ ...stack, ...narrow }}>
      <h3 style={{ margin: 0 }}>Leave the course</h3>
      <Button ref={button} status="destructive" leadingIcon="delete" onClick={() => setOpen(true)}>Leave this course</Button>
      <Dialog
        role="alertdialog"
        title="Leave this course?"
        description="Your notes and files are deleted after 30 days."
        open={open}
        onClose={close}
        primaryButton={
          <Button
            status="destructive"
            onClick={() => {
              setLeft(true)
              close()
            }}
          >
            Leave the course
          </Button>
        }
        secondaryButton={<Button status="neutral" type="secondary" onClick={close}>Stay</Button>}
      />
      <Alert
        status="neutral"
        title="You left the course"
        description="You can come back for 30 days."
        open={left}
        action={
          <Button
            type="secondary"
            status="neutral"
            onClick={() => {
              button.current?.focus()
              setLeft(false)
            }}
          >
            Undo
          </Button>
        }
      />
    </div>
  )
}

export function Settings() {
  const [captions, setCaptions] = useState(true)
  const [autoplay, setAutoplay] = useState(false)
  return (
    <Section id="settings" title="Settings">
      <div style={{ ...stack, ...narrow }}>
        <h3 style={{ margin: 0 }}>Video</h3>
        <Switch label="Show captions" statusText checked={captions} onChange={(event) => setCaptions(event.target.checked)} />
        <Switch label="Play the next lesson by itself" statusText checked={autoplay} onChange={(event) => setAutoplay(event.target.checked)} />
      </div>
      <Emails />
      <YourData />
      <Leave />
    </Section>
  )
}
