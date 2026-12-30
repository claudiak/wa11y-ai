import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
  ],
  "framework": "@storybook/react-vite",
  // The same groups as the pages of the UI Kit in Figma.
  // The title in each story file gives the group and the Figma name.
  // Components, and those inside a group such as Forms, sort alphabetically by themselves.
  "storySorts": [
    {
      method: 'alphabetical',
      order: [
        'Kitchen Sink',
        'Foundations',
        ['Colors', 'Typography', 'Layout'],
        'Recipes',
        [
          'Error Recipe',
          'Sign in',
          'Delete something safely',
          'Load content',
          'Search and filter a list',
          'Ask an AI',
          'Suggest alt text',
          'Explain an error in simpler words',
          'Understand a letter',
          'When the AI fails or is not sure',
        ],
        'Templates',
        ['User Profile', 'Chat with Ally', 'Help panel'],
        'Components',
        'Icons',
        'Logo',
      ],
    },
  ],
});