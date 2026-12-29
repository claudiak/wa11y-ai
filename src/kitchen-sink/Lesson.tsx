import { useEffect, useState } from 'react'
import { Accordion } from '../components/Accordion/Accordion'
import { AccordionItem } from '../components/Accordion/AccordionItem'
import { AiLabel } from '../components/AiLabel/AiLabel'
import { Alert } from '../components/Alert/Alert'
import { AvatarListing } from '../components/Avatar/AvatarListing'
import { photos } from '../components/Avatar/example-photo'
import { Badge } from '../components/Badge/Badge'
import { Breadcrumbs } from '../components/Breadcrumbs/Breadcrumbs'
import { Button } from '../components/Button/Button'
import { pictures } from '../components/Card/example-picture'
import { IconButton } from '../components/IconButton/IconButton'
import { Link } from '../components/Link/Link'
import { Spinner } from '../components/Spinner/Spinner'
import { Tabs } from '../components/Tabs/Tabs'
import { TextArea } from '../components/TextArea/TextArea'
import { Tooltip } from '../components/Tooltip/Tooltip'
import { Section } from './Section'
import { full, narrow, row, stack } from './layout'

function Steps() {
  const [checking, setChecking] = useState(false)
  useEffect(() => {
    if (!checking) return
    const timer = setTimeout(() => setChecking(false), 2500)
    return () => clearTimeout(timer)
  }, [checking])
  return (
    <div style={stack}>
      <ol style={{ margin: 0, paddingInlineStart: 24 }}>
        <li>Clean the lens of your phone.</li>
        <li>Hold the phone sideways, with both hands.</li>
        <li>Film for 10 seconds before you move.</li>
      </ol>
      <p style={{ margin: 0 }}>
        Read <Link href="#files">how to add your video</Link>, or see the{' '}
        <Link href="https://www.w3.org/WAI/media/av/" opensInNewTab>W3C guide to video</Link>.
      </p>
      <Button type="secondary" leadingIcon="refresh" onClick={() => setChecking(true)}>Check for new steps</Button>
      <Spinner label="Checking for new steps" loading={checking} resultMessage="You have all the steps" />
    </div>
  )
}

function Notes() {
  const [saved, setSaved] = useState(false)
  return (
    <div style={{ ...stack, ...narrow }}>
      <TextArea label="Your notes" helperText="Only you can see them" maxLength={200} onChange={() => setSaved(false)} />
      <Button onClick={() => setSaved(true)}>Save notes</Button>
      <Alert status="success" title="Your notes are saved" open={saved} onClose={() => setSaved(false)} />
    </div>
  )
}

const Questions = () => (
  <Accordion headingLevel={3}>
    <AccordionItem title="Do I need a good camera?" defaultOpen>
      No. The camera of your phone is enough.
    </AccordionItem>
    <AccordionItem title="How long is the lesson?" summary="About 20 minutes">
      The video takes 8 minutes, and the exercise about 12. You can stop and come back.
    </AccordionItem>
    <AccordionItem title="Can I watch it without sound?">
      Yes. Every video has captions and a transcript.
    </AccordionItem>
  </Accordion>
)

export function Lesson() {
  const [favorite, setFavorite] = useState(false)
  return (
    <Section
      id="lesson"
      title="Make your first video"
      before={
        <Breadcrumbs
          items={[
            { label: 'Courses', href: '#courses' },
            { label: 'Video', href: '#courses' },
          ]}
          current="Make your first video"
        />
      }
    >
      <div style={row}>
        <Badge status="success">Captions</Badge>
        <Badge status="neutral" leadingIcon="calendar">20 minutes</Badge>
        <Badge status="warning">Ends on Friday</Badge>
        <IconButton
          icon="favorite"
          type={favorite ? 'primary' : 'secondary'}
          aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
          onClick={() => setFavorite(!favorite)}
        />
        <Tooltip message="Everyone with the link can see it">
          <Button type="secondary" leadingIcon="share">Share this lesson</Button>
        </Tooltip>
      </div>
      <div style={{ ...full, display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(min(20rem, 100%), 1fr))' }}>
        <figure style={{ margin: 0 }}>
          <div style={{ position: 'relative' }}>
            <img
              src={pictures.hills}
              alt="Hills at sunset, with a pale sun behind them"
              style={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 8 }}
            />
            <div style={{ position: 'absolute', insetBlockStart: 12, insetInlineStart: 12 }}>
              <AiLabel />
            </div>
          </div>
          <figcaption style={{ marginBlockStart: 8 }}>The first picture of the lesson, made with AI.</figcaption>
          <div style={{ marginBlockStart: 16 }}>
            <AvatarListing name="Samira Nassar" description="Your teacher" photo={photos.samira} href="#people" />
          </div>
        </figure>
        <Tabs
          label="About this lesson"
          tabs={[
            { id: 'steps', label: 'Steps', content: <Steps /> },
            { id: 'notes', label: 'Notes', content: <Notes /> },
            { id: 'questions', label: 'Questions', content: <Questions /> },
          ]}
        />
      </div>
    </Section>
  )
}
