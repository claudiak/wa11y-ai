import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { ErrorSummary } from './ErrorSummary'

const meta = preview.meta({
  title: 'Components/Forms/Error Summary',
  component: ErrorSummary,
  args: {
    errors: [
      { fieldId: 'email', message: 'Enter your email' },
      { fieldId: 'contact', message: 'Choose a contact method' },
    ],
  },
})

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'There are 2 problems' })).toBeVisible()
    await expect(canvas.getByRole('heading', { name: 'There are 2 problems' })).toBeVisible()
    const link = canvas.getByRole('link', { name: 'Enter your email' })
    await expect(link.getBoundingClientRect().height).toBe(44)
  },
})

export const Dark = Default.extend({ globals: { theme: 'dark' } })

export const OneProblem = meta.story({
  args: {
    errors: [{ fieldId: 'email', message: 'Enter your email' }],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'There is 1 problem' })).toBeVisible()
    await expect(canvas.getByText(/^Fix it and send/)).toBeVisible()
  },
})
