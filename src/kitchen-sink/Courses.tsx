import { useEffect, useRef, useState } from 'react'
import { Avatar } from '../components/Avatar/Avatar'
import { AvatarGroup } from '../components/Avatar/AvatarGroup'
import { AvatarListing } from '../components/Avatar/AvatarListing'
import { photos } from '../components/Avatar/example-photo'
import { Badge } from '../components/Badge/Badge'
import { Button } from '../components/Button/Button'
import { Card } from '../components/Card/Card'
import { CardHorizontal } from '../components/Card/CardHorizontal'
import { pictures } from '../components/Card/example-picture'
import { Icon } from '../components/Icon/Icon'
import { ProgressBar } from '../components/ProgressBar/ProgressBar'
import { Section } from './Section'
import { goTo } from './layout'

const learners = [
  { name: 'Luna Prado', photo: photos.luna },
  { name: 'Elio Baptiste', photo: photos.elio },
  { name: 'Ada Holm', photo: photos.ada },
]

/** The button works for a moment, then says the result. */
function SaveForLater({ course }: { course: string }) {
  const [state, setState] = useState<'off' | 'saving' | 'saved'>('off')
  useEffect(() => {
    if (state !== 'saving') return
    const timer = setTimeout(() => setState('saved'), 2000)
    return () => clearTimeout(timer)
  }, [state])
  const label = { off: 'Save for later', saving: 'Saving', saved: 'Remove from saved' }[state]
  return (
    <Button
      type="secondary"
      aria-label={`${label}: ${course}`}
      loading={state === 'saving'}
      resultMessage="Saved for later"
      onClick={() => setState(state === 'saved' ? 'off' : 'saving')}
    >
      {label}
    </Button>
  )
}

const allSuggestions = [
  { name: 'Blue Lake', about: 'Travel group', action: 'Join', leading: <img src={pictures.lake} alt="" /> },
  { name: 'Finn Weber', about: 'Teaches editing', action: 'Follow', leading: <Avatar name="Finn Weber" photo={photos.finn} size={40} decorative /> },
  { name: 'Camera fans', about: 'Photo group', action: 'Join', leading: <Icon name="favorite" size={32} /> },
]

function Suggestions() {
  const [suggestions, setSuggestions] = useState(allSuggestions)
  const [joined, setJoined] = useState<string[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const hidden = useRef<number>(undefined)

  // The pressed X is gone, so focus goes to the next one, or to the heading.
  useEffect(() => {
    if (hidden.current === undefined) return
    const index = Math.min(hidden.current, suggestions.length - 1)
    hidden.current = undefined
    const next = list.current?.children[index]?.querySelector<HTMLElement>('button[aria-label^="Hide"]')
    ;(next ?? heading.current)?.focus()
  }, [suggestions])

  return (
    <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
      <h3 ref={heading} tabIndex={-1} style={{ margin: 0 }}>Suggestions for you</h3>
      <ul role="list" ref={list} style={{ display: 'grid', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
        {suggestions.map(({ name, about, action, leading }, index) => {
          const label = joined.includes(name) ? 'Undo' : action
          return (
            <li key={name}>
              <CardHorizontal
                title={name}
                headingLevel={4}
                description={joined.includes(name) ? 'Done. You will hear from them soon' : about}
                leading={leading}
                action={
                  <Button
                    type="secondary"
                    aria-label={`${label} ${name}`}
                    onClick={() => setJoined(joined.includes(name) ? joined.filter((other) => other !== name) : [...joined, name])}
                  >
                    {label}
                  </Button>
                }
                closeLabel={`Hide ${name}`}
                onClose={() => {
                  hidden.current = index
                  setSuggestions(suggestions.filter((other) => other.name !== name))
                }}
              />
            </li>
          )
        })}
      </ul>
      {suggestions.length === 0 && (
        <Button type="secondary" onClick={() => {
            // This button goes away, so focus moves to the title.
            heading.current?.focus()
            setSuggestions(allSuggestions)
          }}>Show suggestions again</Button>
      )}
    </div>
  )
}

export function Courses() {
  return (
    <Section id="courses" title="Continue learning">
      <ul role="list" className="wa11y-page-cards" style={{ width: '100%', margin: 0 }}>
        <li>
          <Card
            title="Make your first video"
            headingLevel={3}
            picture={pictures.hills}
            badge={<Badge status="info" size="small">New lesson</Badge>}
            description="Film, cut and share a short video with your phone."
            people={<AvatarGroup people={learners} total={25} size={24} />}
            progress={<ProgressBar label="Lesson 2 of 6" value={33} />}
            actions={
              <>
                <Button aria-label="Continue Make your first video" onClick={() => goTo('lesson')}>Continue</Button>
                <SaveForLater course="Make your first video" />
              </>
            }
          />
        </li>
        <li>
          {/* The whole card is one link. */}
          <Card
            title="Write captions that help"
            headingLevel={3}
            href="#join"
            picture={pictures.lake}
            badge={<Badge status="success" size="small">Free</Badge>}
            note="Starts on Monday"
            description="Captions for people who can't hear, and for people on a noisy bus."
            author={<AvatarListing name="Samira Nassar" description="Teacher" photo={photos.samira} size={32} />}
          />
        </li>
        <li><Suggestions /></li>
      </ul>
    </Section>
  )
}
