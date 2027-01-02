import { useEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Avatar } from '../components/Avatar/Avatar'
import { AvatarGroup } from '../components/Avatar/AvatarGroup'
import { photos } from '../components/Avatar/example-photo'
import { Badge } from '../components/Badge/Badge'
import { Button } from '../components/Button/Button'
import { Card } from '../components/Card/Card'
import { CardHorizontal } from '../components/Card/CardHorizontal'
import { pictures } from '../components/Card/example-picture'
import { Icon } from '../components/Icon/Icon'
import { IconButton } from '../components/IconButton/IconButton'
import { FloatingMenu } from '../components/Navigation/FloatingMenu'
import { Header } from '../components/Navigation/Header'
import { Sidebar } from '../components/Navigation/Sidebar'
import { footerLinks, logo, mainLinks, mobileMenu, sidebarItems, tools } from '../components/Navigation/example-links'
import { Footer } from '../components/PageLayout/Footer'
import { PageLayout } from '../components/PageLayout/PageLayout'
import { ProgressBar } from '../components/ProgressBar/ProgressBar'
import { Table, type TableColumn, type TableSort } from '../components/Table/Table'
import { team, teamColumns, type Person } from '../recipes/example-team'

const learners = [
  { name: 'Luna Prado', photo: photos.luna },
  { name: 'Elio Baptiste', photo: photos.elio },
  { name: 'Ada Holm', photo: photos.ada },
]

interface Course {
  title: string
  description: string
  topic: string
  picture: string
  step: number
  steps: number
}

const courses: Course[] = [
  { title: 'Memory techniques', description: 'Learn proven ways to remember more.', topic: 'Study', picture: pictures.hills, step: 3, steps: 6 },
  { title: 'Sea and climate', description: 'See how oceans shape the weather.', topic: 'Science', picture: pictures.lake, step: 1, steps: 4 },
]

const CourseCard = ({ title, description, topic, picture, step, steps }: Course) => (
  <Card
    title={title}
    description={description}
    picture={picture}
    badge={<Badge status="neutral" size="small">{topic}</Badge>}
    people={<AvatarGroup people={learners} total={25} size={24} />}
    progress={<ProgressBar label={`Step ${step} of ${steps}`} value={(step / steps) * 100} />}
    actions={
      <>
        <Button aria-label={`Continue ${title}`}>Continue</Button>
        <Button type="secondary" aria-label={`Skip ${title}`}>Skip</Button>
      </>
    }
  />
)

const allSuggestions = [
  { name: 'Blue Lake', about: 'Travel group', action: 'Join', leading: <img src={pictures.lake} alt="" /> },
  { name: 'Ada Holm', about: '238 followers', action: 'Follow', leading: <Avatar name="Ada Holm" photo={photos.ada} size={40} decorative /> },
  { name: 'Camping fans', about: 'Outdoor group', action: 'Join', leading: <Icon name="info" size={32} /> },
]

function Suggestions() {
  const [suggestions, setSuggestions] = useState(allSuggestions)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const hidden = useRef<number>(undefined)

  // The pressed X is gone, so focus goes to the next one, or to the heading.
  useEffect(() => {
    if (hidden.current === undefined) return
    const index = Math.min(hidden.current, suggestions.length - 1)
    hidden.current = undefined
    const next = listRef.current?.children[index]?.querySelector<HTMLElement>('button[aria-label^="Hide"]')
    ;(next ?? headingRef.current)?.focus()
  }, [suggestions])

  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12, alignContent: 'start' }}>
      <h2 ref={headingRef} tabIndex={-1}>Suggestions for you</h2>
      <ul role="list" ref={listRef} style={{ display: 'grid', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
        {suggestions.map(({ name, about, action, leading }, index) => (
          <li key={name}>
            <CardHorizontal
              title={name}
              description={about}
              leading={leading}
              action={<Button type="secondary" aria-label={`${action} ${name}`}>{action}</Button>}
              closeLabel={`Hide ${name}`}
              onClose={() => {
                hidden.current = index
                setSuggestions(suggestions.filter((other) => other.name !== name))
              }}
            />
          </li>
        ))}
      </ul>
      {suggestions.length === 0 && <p style={{ margin: 0 }}>You have no suggestions now.</p>}
    </section>
  )
}

const columns: TableColumn<Person>[] = [
  ...teamColumns,
  {
    key: 'actions',
    label: 'Actions',
    render: ({ name }) => (
      <span style={{ display: 'inline-flex', gap: 4 }}>
        <IconButton icon="edit" type="ghost" aria-label={`Edit ${name}`} />
        <IconButton icon="delete" type="ghost" aria-label={`Delete ${name}`} />
      </span>
    ),
  },
]

function Team() {
  const [sort, setSort] = useState<TableSort>({ key: 'name', direction: 'ascending' })
  const [selected, setSelected] = useState(['Luna Prado'])
  const key = sort.key as 'name' | 'status' | 'joined'
  return (
    <Table
      caption="People in your team"
      captionLevel={2}
      columns={columns}
      rows={[...team].sort((a, b) => a[key].localeCompare(b[key]) * (sort.direction === 'ascending' ? 1 : -1))}
      getRowId={(person) => person.name}
      sort={sort}
      onSortChange={setSort}
      selection={{
        selected,
        onChange: setSelected,
        getLabel: (person) => `Select ${person.name}`,
        allLabel: 'Select all people',
      }}
    />
  )
}

/** A whole page: header, sidebar, cards, suggestions, a table and footer. */
function UserProfilePage() {
  return (
    <PageLayout
      layout="full"
      title="Your courses"
      description="Pick up where you left off."
      action={<Button leadingIcon="add">Add course</Button>}
      header={<Header logo={logo} links={mainLinks} tools={tools} menu={mobileMenu} />}
      sidebar={<Sidebar items={sidebarItems.map((item) => ('items' in item ? { ...item, defaultOpen: true } : item))} />}
      cardsTitle="Continue learning"
      cards={[
        ...courses.map((course) => <CourseCard key={course.title} {...course} />),
        <Suggestions key="suggestions" />,
      ]}
      footer={<Footer logo={logo} links={footerLinks} />}
      floatingMenu={<FloatingMenu links={mainLinks} />}
    >
      <Team />
    </PageLayout>
  )
}

const meta = preview.meta({
  title: 'Templates/User Profile',
  component: UserProfilePage,
  // Each example is a whole page, so it needs its own frame on the docs page.
  parameters: { docs: { story: { inline: false, height: '640px' } } },
  decorators: [(Story) => <div style={{ margin: -24 }}><Story /></div>],
})

/** The same page in every user profile. Only the colors change. */
export const Public = meta.story({
  play: async ({ canvas, canvasElement }) => {
    // The header, the content and the footer have the same edges.
    const edges = ['.wa11y-header-bar', '.wa11y-page-body', '.wa11y-footer'].map((area) => {
      const { paddingLeft, paddingRight } = getComputedStyle(canvasElement.querySelector(area)!)
      return `${paddingLeft} ${paddingRight}`
    })
    await expect(new Set(edges).size).toBe(1)

    // Short labels on screen, full names for screen readers.
    for (const name of ['Join Blue Lake', 'Follow Ada Holm', 'Continue Memory techniques', 'Skip Sea and climate', 'Hide Blue Lake', 'Edit Ada Holm']) {
      await expect(canvas.getByRole('button', { name })).toBeVisible()
    }
    // One title, and no gaps between the levels.
    const levels = canvas.getAllByRole('heading').map((heading) => Number(heading.localName[1]))
    await expect(levels[0]).toBe(1)
    await expect(levels.filter((level) => level === 1)).toHaveLength(1)
    await expect(levels.every((level, index) => index === 0 || level - levels[index - 1] <= 1)).toBe(true)
  },
})

export const LoggedIn = meta.story({ globals: { profile: 'logged-in' } })
export const Admin = meta.story({ globals: { profile: 'admin' } })
export const Neutral = meta.story({ globals: { profile: 'neutral' } })
export const LoggedInDark = meta.story({ globals: { profile: 'logged-in', theme: 'dark' } })

/** Everything is one column, and each person is a block. The main links are in the Floating Menu. */
export const PublicMobile = meta.story({ globals: { viewport: { value: 'mobile1' } } })
export const LoggedInMobile = meta.story({ globals: { profile: 'logged-in', viewport: { value: 'mobile1' } } })
export const AdminMobile = meta.story({ globals: { profile: 'admin', viewport: { value: 'mobile1' } } })
export const NeutralMobile = meta.story({ globals: { profile: 'neutral', viewport: { value: 'mobile1' } } })
export const AdminMobileDark = meta.story({ globals: { profile: 'admin', theme: 'dark', viewport: { value: 'mobile1' } } })

/** Press the X on a suggestion: focus goes to the next one, and to the heading after the last. */
export const HideSuggestions = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Hide Blue Lake' }))
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Hide Ada Holm' })).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Hide Camping fans' })).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getByRole('heading', { name: 'Suggestions for you' })).toHaveFocus())
  },
})
