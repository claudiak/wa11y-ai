/** People and columns for the recipe with a list, and for the templates. */
import { AvatarListing } from '../components/Avatar/AvatarListing'
import { photos } from '../components/Avatar/example-photo'
import { Badge } from '../components/Badge/Badge'
import type { TableColumn } from '../components/Table/Table'

export const statuses = ['Active', 'Invited', 'Expired'] as const

export interface Person {
  name: string
  role: string
  photo?: string
  status: (typeof statuses)[number]
  joined: string
}

export const team: Person[] = [
  { name: 'Ada Holm', role: 'Designer', photo: photos.ada, status: 'Active', joined: '2026-07-18' },
  { name: 'Elio Baptiste', role: 'Developer', photo: photos.elio, status: 'Invited', joined: '2026-08-02' },
  { name: 'Luna Prado', role: 'Researcher', photo: photos.luna, status: 'Active', joined: '2026-08-09' },
  { name: 'Ren Tanaka', role: 'Writer', photo: photos.ren, status: 'Expired', joined: '2026-06-05' },
]

const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const aToZ = { ascending: 'A to Z', descending: 'Z to A' }

export const teamColumns: TableColumn<Person>[] = [
  {
    key: 'name',
    label: 'Name',
    sortable: true,
    sortText: aToZ,
    render: ({ name, role, photo }) => <AvatarListing name={name} description={role} photo={photo} size={32} />,
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    sortText: aToZ,
    // Ordinary statuses are plain text. A badge is for the ones that need attention.
    render: ({ status }) =>
      status === 'Active' ? status : <Badge status={status === 'Invited' ? 'info' : 'warning'}>{status}</Badge>,
  },
  {
    key: 'joined',
    label: 'Joined',
    sortable: true,
    sortText: { ascending: 'oldest first', descending: 'newest first' },
    render: ({ joined }) => date.format(new Date(joined)),
  },
]
