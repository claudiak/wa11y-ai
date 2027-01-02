import { useEffect, useState } from 'react'
import { Badge } from '../components/Badge/Badge'
import { Button } from '../components/Button/Button'
import { Card } from '../components/Card/Card'
import { Icon } from '../components/Icon/Icon'
import type { IconName } from '../components/Icon/icon-paths'
import { ProgressBar } from '../components/ProgressBar/ProgressBar'
import { Spinner } from '../components/Spinner/Spinner'
import { Section } from './Section'
import { full, row, stack } from './layout'

const numbers: { label: string; value: number; change: string; icon: IconName }[] = [
  { label: 'Lessons finished', value: 12, change: '3 more than last week', icon: 'check-circle' },
  { label: 'Hours of video', value: 8, change: '1 fewer than last week', icon: 'analytics' },
  { label: 'People in your courses', value: 25, change: '4 new people', icon: 'person' },
  { label: 'Messages', value: 3, change: 'Not read yet', icon: 'mail' },
]

/** Runs from 0 to 100, and can start again as many times as people want. */
function Publishing() {
  const [value, setValue] = useState<number>()
  const running = value !== undefined && value < 100
  useEffect(() => {
    if (value === undefined || value >= 100) return
    const timer = setTimeout(() => setValue(value + 10), 800)
    return () => clearTimeout(timer)
  }, [value])
  return (
    <div style={stack}>
      <div style={full}>
        <ProgressBar
          label="Publish My first video"
          value={value ?? 0}
          helperText={value === undefined ? 'Not started' : running ? 'You can keep working' : undefined}
          completeMessage="Your video is published"
        />
      </div>
      {/* The button stays, so focus stays too. */}
      <Button type="secondary" onClick={() => setValue(0)}>{value === undefined ? 'Publish' : 'Start again'}</Button>
    </div>
  )
}

export function Overview() {
  const [updating, setUpdating] = useState(false)
  const [updates, setUpdates] = useState(0)
  useEffect(() => {
    if (!updating) return
    const timer = setTimeout(() => {
      setUpdating(false)
      setUpdates((count) => count + 1)
    }, 4000)
    return () => clearTimeout(timer)
  }, [updating])

  return (
    <Section id="overview" title="This week">
      <div style={{ ...row, minHeight: 44 }}>
        <Button type="secondary" leadingIcon="refresh" onClick={() => setUpdating(true)}>Update the numbers</Button>
        <Spinner label="Updating the numbers" loading={updating} resultMessage="The numbers are up to date" />
      </div>
      <ul role="list" className="wa11y-page-cards" style={{ ...full, margin: 0 }}>
        {numbers.map(({ label, value, change, icon }) => (
          <li key={label}>
            <Card>
              <div style={{ display: 'grid', gap: 4 }}>
                <div style={{ ...row, gap: 8 }}>
                  <Icon name={icon} />
                  <h3 style={{ margin: 0, fontSize: 'var(--wa11y-font-size-label)', lineHeight: 'var(--wa11y-line-height-label)' }}>{label}</h3>
                </div>
                <p style={{ margin: 0, fontSize: 'var(--wa11y-font-size-h1)', fontWeight: 700, lineHeight: 1.2 }}>{value + updates}</p>
                <p style={{ margin: 0, color: 'var(--wa11y-text-secondary)' }}>{change}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <div style={{ ...row, gap: 8 }}>
        <h3 style={{ margin: 0 }}>In progress</h3>
        <Badge status="info" size="small">3 things</Badge>
      </div>
      <div style={{ ...full, display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(min(16rem, 100%), 1fr))' }}>
        <Publishing />
        <ProgressBar label="Write captions" value={60} helperText="6 of 10 minutes" />
        <ProgressBar label="Upload the photos of the course" value={40} error="Error: it stopped at 40%. Try again in Files" />
      </div>
    </Section>
  )
}
