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
  // The same groups and order as the pages of the UI Kit in Figma.
  // The title in each story file gives the group and the Figma name.
  "storySorts": [
    {
      method: 'alphabetical',
      order: [
        'Foundations',
        ['Colors', 'Typography', 'Layout'],
        'Recipes',
        [
          'Error Recipe',
          'Sign in',
          'Delete something safely',
          'Load content',
          'Search and filter a list',
        ],
        'Templates',
        'Components',
        ['Button', ['Button', 'Icon Button', 'Split Button', 'Menu']],
        'Icons',
        'Logo',
      ],
    },
  ],
});