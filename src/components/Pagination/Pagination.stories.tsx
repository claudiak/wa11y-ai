import { useRef, useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Pagination, type PaginationProps } from './Pagination'

/** Changes the page, then moves focus to the heading of the list. */
function PagedList(args: PaginationProps) {
  const [page, setPage] = useState(args.page)
  const heading = useRef<HTMLHeadingElement>(null)
  return (
    <>
      <h2 ref={heading} tabIndex={-1} className="wa11y-h4" style={{ width: 'fit-content', marginBlockEnd: 16 }}>
        Results, page {page} of {args.total}
      </h2>
      <Pagination
        {...args}
        page={page}
        onPageChange={(next, event) => {
          event.preventDefault()
          setPage(next)
          heading.current?.focus()
        }}
      />
    </>
  )
}

const meta = preview.meta({
  title: 'Components/Pagination',
  component: Pagination,
  args: { page: 5, total: 68, view: 'full', getHref: (page) => `#page-${page}` },
})

/** After moving, focus goes to the heading of the list. */
export const Default = meta.story({
  args: { view: 'auto' },
  render: (args) => <PagedList {...args} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Next page' }))
    await expect(canvas.getByRole('heading', { name: 'Results, page 6 of 68' })).toHaveFocus()
  },
})

export const MiddlePage = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Pagination' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Page 5' })).toHaveAttribute('aria-current', 'page')
    await expect(canvas.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Previous page', 'Page 1', 'Page 4', 'Page 5', 'Page 6', 'Page 68', 'Next page',
    ])
  },
})

/** No Previous, because there is nowhere to go. It is never disabled. */
export const FirstPage = meta.story({
  args: { page: 1 },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: 'Previous page' })).toBeNull()
    await expect(canvas.getAllByRole('link')).toHaveLength(5)
  },
})

/** No Next, because there is nowhere to go. */
export const LastPage = meta.story({
  args: { page: 68 },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: 'Next page' })).toBeNull()
    await expect(canvas.getAllByRole('link')).toHaveLength(5)
  },
})

/** With few pages, every number shows. */
export const FewPages = meta.story({
  args: { page: 2, total: 4 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link', { name: /^Page/ })).toHaveLength(4)
  },
})

/** For small screens. With the view on auto, it shows by itself. */
export const Compact = meta.story({
  args: { view: 'compact' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Page 5 of 68')).toBeVisible()
    await expect(canvas.getAllByRole('link')).toHaveLength(2)
  },
})

export const UserProfile = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Pagination {...args} label={`Pagination, ${profile}`} />
        </div>
      ))}
    </div>
  ),
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
