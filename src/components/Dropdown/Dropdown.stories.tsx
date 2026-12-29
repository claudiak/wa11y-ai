import { expect, fn, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Dropdown } from './Dropdown'

const countries = ['Brazil', 'Canada', 'Ireland', 'Mexico', 'Portugal', 'South Africa', 'South Korea', 'Spain', 'Sweden']

const meta = preview.meta({
  title: 'Components/Forms/Dropdown',
  component: Dropdown,
  args: {
    label: 'Country',
    placeholder: 'Select a country',
    helperText: 'Where you live now',
    options: countries.map((label) => ({ value: label.toLowerCase(), label })),
    onChange: fn(),
  },
  // Room for the open list.
  decorators: [(Story) => <div style={{ maxWidth: 320, minHeight: 460 }}><Story /></div>],
})

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Country' })
    await userEvent.tab()
    await expect(field).toHaveFocus()
    await expect(getComputedStyle(field).outlineWidth).toBe('3px')
    await expect(field).toHaveAccessibleDescription('Where you live now')
    await expect(field.getBoundingClientRect().height).toBe(48)
  },
})

export const Filled = meta.story({ args: { defaultValue: 'ireland' } })

export const Open = meta.story({
  args: { defaultValue: 'ireland' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox'))
    await expect(canvas.getByRole('listbox', { name: 'Country' })).toBeVisible()
    await expect(canvas.getByRole('option', { name: 'Ireland' })).toHaveAttribute('aria-selected', 'true')
  },
})

export const OpenDark = Open.extend({ globals: { theme: 'dark' } })

/** Arrows, Home, End and typing move. Enter selects. Escape closes without changing the choice. */
export const Keyboard = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('combobox')
    const current = () => document.getElementById(field.getAttribute('aria-activedescendant')!)
    field.focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect(current()).toHaveTextContent('Brazil')
    await userEvent.keyboard('{ArrowDown}')
    await expect(current()).toHaveTextContent('Canada')
    await userEvent.keyboard('{End}')
    await expect(current()).toHaveTextContent('Sweden')
    await userEvent.keyboard('{Home}')
    await expect(current()).toHaveTextContent('Brazil')
    await userEvent.keyboard('south k')
    await expect(current()).toHaveTextContent('South Korea')
    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('listbox')).toBeNull()
    await expect(args.onChange).not.toHaveBeenCalled()

    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith('canada')
    await expect(field).toHaveTextContent('Canada')
    await expect(field).toHaveFocus()
  },
})

export const ErrorState = meta.story({
  name: 'Error',
  args: { required: true, error: 'Error: select a country' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Country' })
    await expect(field).toBeInvalid()
    await expect(field).toHaveAccessibleDescription('Error: select a country Where you live now')
  },
})

/** Focus moves to the search field, and the number of results is announced. */
export const Search = meta.story({
  args: { search: true },
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Country' })
    await userEvent.click(field)
    const search = canvas.getByRole('combobox', { name: 'Search' })
    await expect(search).toHaveFocus()
    await userEvent.keyboard('SOUTH')
    await expect(canvas.getAllByRole('option')).toHaveLength(2)
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('2 results'))
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith('south korea')
    await expect(field).toHaveFocus()
    await expect(field).toHaveTextContent('South Korea')
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getAllByRole('option')).toHaveLength(countries.length)
  },
})

export const SearchNoResults = meta.story({
  args: { search: true },
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('combobox', { name: 'Country' }).focus()
    await userEvent.keyboard('xyz')
    await expect(canvas.getByRole('combobox', { name: 'Search' })).toHaveValue('xyz')
    await expect(canvas.queryByRole('listbox')).toBeNull()
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('No results'))
  },
})

/** The list stays open, so people can choose several. Escape or Tab closes it. */
export const Multiple = meta.story({
  args: { label: 'Countries', multiple: true, defaultValue: ['canada', 'ireland'], onChange: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Countries' })
    await expect(field).toHaveTextContent('Canada, Ireland')
    await userEvent.click(field)
    await expect(canvas.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true')
    await userEvent.keyboard('{Home}{Enter}')
    await expect(args.onChange).toHaveBeenLastCalledWith(['brazil', 'canada', 'ireland'])
    await userEvent.click(canvas.getByRole('option', { name: 'Canada' }))
    await expect(args.onChange).toHaveBeenLastCalledWith(['brazil', 'ireland'])
    await expect(canvas.getByRole('listbox')).toBeVisible()
    await expect(field).toHaveFocus()
    await expect(field).toHaveTextContent('Brazil, Ireland')
  },
})

export const MultipleDark = Multiple.extend({ globals: { theme: 'dark' } })

export const MultipleWithSearch = meta.story({
  args: { label: 'Countries', multiple: true, search: true, onChange: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Countries' }))
    await userEvent.keyboard('sp{Enter}')
    await expect(args.onChange).toHaveBeenLastCalledWith(['spain'])
    await expect(canvas.getByRole('combobox', { name: 'Search' })).toHaveFocus()
  },
})

/** People can reach and read the choice, but the list does not open. */
export const ReadOnly = meta.story({
  args: { readOnly: true, defaultValue: 'ireland' },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox')
    await userEvent.click(field)
    await userEvent.keyboard('{Enter}b')
    await expect(field).toHaveFocus()
    await expect(canvas.queryByRole('listbox')).toBeNull()
  },
})
