import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import '../src/styles/global.css'
import { getStoryCode } from './story-code'

const preview = definePreview({
  addons: [addonA11y(), addonDocs()],
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { source: { transform: getStoryCode } },
    // An accessibility problem fails the story test.
    a11y: { test: 'error' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  // The Theme and User Profile menus in the Storybook toolbar.
  globalTypes: {
    theme: {
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
    profile: {
      toolbar: {
        title: 'User Profile',
        icon: 'user',
        dynamicTitle: true,
        items: [
          { value: 'public', title: 'Public' },
          { value: 'logged-in', title: 'Logged In' },
          { value: 'admin', title: 'Admin' },
          { value: 'neutral', title: 'Neutral' },
        ],
      },
    },
  },
  initialGlobals: { theme: 'light', profile: 'public' },
  decorators: [
    (Story, { globals }) => (
      <div data-theme={globals.theme} data-profile={globals.profile} style={{ padding: 24 }}>
        <Story />
      </div>
    ),
  ],
})

export default preview
