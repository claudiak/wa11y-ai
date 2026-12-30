import { useEffect, useState } from 'react'
import { Alert } from '../components/Alert/Alert'
import { Dropdown } from '../components/Dropdown/Dropdown'
import { Link } from '../components/Link/Link'
import { FloatingMenu, type FloatingMenuLink } from '../components/Navigation/FloatingMenu'
import { Header } from '../components/Navigation/Header'
import { Sidebar, type SidebarProps } from '../components/Navigation/Sidebar'
import { footerLinks, logo, tools } from '../components/Navigation/example-links'
import { Footer } from '../components/PageLayout/Footer'
import { PageLayout } from '../components/PageLayout/PageLayout'
import { SplitButton } from '../components/SplitButton/SplitButton'
import { Switch } from '../components/Switch/Switch'
import { Table } from '../components/Table/Table'
import { AskAlly } from './AskAlly'
import { Courses } from './Courses'
import { Files } from './Files'
import { Join } from './Join'
import { Lesson } from './Lesson'
import { Overview } from './Overview'
import { People } from './People'
import { Settings } from './Settings'
import { Section } from './Section'
import { full, goTo, narrow } from './layout'
import { testList } from './test-list'

const links: FloatingMenuLink[] = [
  { label: 'Dashboard', href: '#overview', icon: 'home', current: true },
  { label: 'People', href: '#people', icon: 'person' },
  { label: 'Files', href: '#files', icon: 'folder' },
  { label: 'Ask Ally', href: '#ask-ally', icon: 'info' },
]

const sidebarItems: SidebarProps['items'] = [
  { label: 'Dashboard', href: '#overview', icon: 'home', current: true },
  { label: 'Courses', href: '#courses', icon: 'favorite' },
  {
    label: 'This course',
    icon: 'apps',
    defaultOpen: true,
    items: [
      { label: 'Lesson', href: '#lesson' },
      { label: 'People', href: '#people' },
      { label: 'Files', href: '#files' },
    ],
  },
  { label: 'Join', href: '#join', icon: 'edit' },
  { label: 'Ask Ally', href: '#ask-ally', icon: 'info' },
  { label: 'Settings', href: '#settings', icon: 'notifications' },
  { label: 'Test list', href: '#test-list', icon: 'check-circle' },
]

const profiles = [
  { value: 'public', label: 'Public' },
  { value: 'logged-in', label: 'Logged In' },
  { value: 'admin', label: 'Admin' },
  { value: 'neutral', label: 'Neutral' },
]

export interface KitchenSinkProps {
  /** How the page starts. People can change it at the top of the page. */
  theme?: 'light' | 'dark'
  profile?: 'public' | 'logged-in' | 'admin' | 'neutral'
}

/** The dashboard of a course site, which uses every component, so you can test them together, like in a real product. */
export function KitchenSink({ theme = 'light', profile: firstProfile = 'public' }: KitchenSinkProps) {
  const [dark, setDark] = useState(theme === 'dark')
  const [profile, setProfile] = useState<string>(firstProfile)
  const [reminder, setReminder] = useState(true)
  const [added, setAdded] = useState('')

  // Screen readers read the title of the page first.
  useEffect(() => {
    const before = document.title
    document.title = 'Dashboard, wA11y Kitchen Sink'
    return () => {
      document.title = before
    }
  }, [])

  return (
    <div data-theme={dark ? 'dark' : 'light'} data-profile={profile} style={{ minHeight: '100vh' }}>
      <PageLayout
        layout="full"
        title="Dashboard"
        description="Hello, Ada. Pick up where you left off."
        action={
          <SplitButton
            label="Add course"
            leadingIcon="add"
            menuLabel="More ways to add a course"
            onClick={() => setAdded('New course added')}
            items={[
              { label: 'Copy a course', leadingIcon: 'save', onSelect: () => setAdded('Course copied') },
              { label: 'Upload a course', leadingIcon: 'upload', onSelect: () => goTo('files') },
            ]}
          />
        }
        header={<Header logo={logo} links={links} tools={tools} menu={<Sidebar items={sidebarItems} canResize={false} />} />}
        sidebar={
          // The page is long, so the menu stays in view. On a low screen its end stays in view.
          <div style={{ position: 'sticky', top: 'min(24px, 100vh - 680px)', flex: 'none', alignSelf: 'start' }}>
            <Sidebar items={sidebarItems} />
          </div>
        }
        footer={<div id="footer"><Footer logo={logo} links={footerLinks} /></div>}
        floatingMenu={<FloatingMenu links={links} />}
      >
        <p style={{ ...narrow, margin: 0 }}>
          This is a demo to test every wA11y component. The people and numbers are examples, nothing is saved or sent,
          and the answers of Ally are written before, not by a real AI. See <Link href="#test-list">what to test</Link>.
        </p>
        <p style={{ ...narrow, margin: 0 }}>
          It was tested manually with VoiceOver and keyboard, but if you find any problems, please{' '}
          <Link href="https://github.com/claudiak/wa11y-ai/issues/new" opensInNewTab>let us know</Link>!
        </p>
        <Alert status="success" title={added || 'Course added'} open={added !== ''} onClose={() => setAdded('')} />
        <Alert
          status="info"
          title="Your live lesson starts at 3 PM"
          description="It has captions and a sign language interpreter."
          open={reminder}
          onClose={() => setReminder(false)}
        />
        <div
          role="group"
          aria-labelledby="looks"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'end',
            gap: '16px 32px',
            padding: 16,
            borderRadius: 8,
            background: 'var(--wa11y-surface-subtle)',
          }}
        >
          <p id="looks" style={{ width: '100%', margin: 0, fontWeight: 600 }}>How the page looks</p>
          <Switch label="Dark mode" statusText checked={dark} onChange={(event) => setDark(event.target.checked)} />
          <div style={{ width: 240, maxWidth: '100%' }}>
            <Dropdown label="User profile" options={profiles} value={profile} onChange={setProfile} />
          </div>
        </div>
        <Overview />
        <Courses />
        <Lesson />
        <People />
        <Files />
        <Join />
        <AskAlly />
        <Settings />
        <Section id="test-list" title="Test list">
          <p style={{ ...narrow, margin: 0 }}>
            Every component is somewhere in this page. This list says where, and what to try.
          </p>
          <div style={full}>
            <Table
              caption="Where each component is"
              captionLevel={3}
              rows={testList}
              getRowId={({ name }) => name}
              columns={[
                { key: 'name', label: 'Component', render: ({ name }) => name },
                {
                  key: 'place',
                  label: 'Where',
                  render: ({ name, place, href }) => (
                    <Link href={href} type="standalone">
                      {place}
                      <span className="wa11y-visually-hidden">, for {name}</span>
                    </Link>
                  ),
                },
                { key: 'what', label: 'What to try', render: ({ what }) => what },
              ]}
            />
          </div>
        </Section>
      </PageLayout>
    </div>
  )
}
