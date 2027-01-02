import preview from '../../../.storybook/preview'
import { Icon } from './Icon'
import { iconPaths, type IconName } from './icon-paths'

const meta = preview.meta({
  title: 'Icons/Icon',
  component: Icon,
  args: { name: 'save' },
})

export const Default = meta.story()

export const AllIcons = meta.story({
  render: () => (
    <ul role="list" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, margin: 0, padding: 0, listStyle: 'none' }}>
      {(Object.keys(iconPaths) as IconName[]).map((name) => (
        <li key={name} style={{ display: 'flex', gap: 8 }}>
          <Icon name={name} /> {name}
        </li>
      ))}
    </ul>
  ),
})
