![Red cover for wA11y UI Kit, version 3.0.0 beta. The tagline reads: Accessibility-first. Token-based. Universal by design. On the right are sample components, including a focused email field, buttons, radio buttons, a dark mode switch, a progress bar and a four-step progress tracker. Created by Claudia Kich.](docs/images/wa11y-ui-kit-cover.png)

# wA11y UI Kit 3.0 BETA

An open source, accessibility-first design system for people and AI tools. In the design kit, every component comes with notes for keyboard, screen reader and contrast, so accessibility is part of the design from the start.

[See the components in Storybook](https://claudiak.github.io/wa11y-ai/) · [Website](https://wa11y.io) · [More of my work](https://www.claudiakich.com)

## Current state

wA11y is a beta, and its parts are at different stages.

| Part | Status |
| --- | --- |
| Figma design kit | Beta |
| React components and CSS | In progress. Not ready to use in a product yet |
| [Storybook](https://claudiak.github.io/wa11y-ai/) | Online. Shows every component built so far, in light and dark mode |
| Claude skills | Being drafted |

**What has been checked:** text contrast, focus rings and target sizes were measured in the design. In code, every example in Storybook passes automated accessibility checks, and the keyboard was tested in Chromium with scripts.

**What hasn't been tested yet:** screen readers. A person still has to test every component with one.

## Built in code so far

- **Foundations:** colors, typography, layout and icons
- **Components:** Accordion, Alert, Avatar, Badge, Breadcrumbs, Card, Chip, Dialog, Link, Pagination, Progress Bar, Skeleton, Spinner, Stepper, Table, Tabs and Tooltip
- **Page parts:** Logo, Header, Sidebar, Floating Menu, Footer and Page Layout
- **Buttons:** Button, Icon Button, Menu and Split Button
- **Forms:** Checkbox, Dropdown, Error Summary, File Upload, Radio, Requirements, Switch, Text Area and Text Field
- **Recipes:** form errors

## What's inside the design kit

- More than 30 components, with an example to copy on each page
- Light and dark mode, working with four user profiles
- Design tokens for color, type, space, corners and focus
- Five recipes: form errors, sign in, delete something safely, load content, and search and filter a list
- Page templates for desktop and mobile that you can play

## Run Storybook on your computer

You can also [open it online](https://claudiak.github.io/wa11y-ai/), with nothing to install.

You need [Node.js](https://nodejs.org) 22.12 or later.

```bash
git clone https://github.com/claudiak/wa11y-ai.git
cd wa11y-ai
npm install
npm run storybook
```

Then open http://localhost:6006.

## Feedback

Found an accessibility problem, or something that isn't clear? Please [open an issue](https://github.com/claudiak/wa11y-ai/issues).

## Credits

Created and maintained by [Claudia Kich](https://www.claudiakich.com).

The design kit uses:

- **Icons:** Material Icons and Material Symbols by Google, Apache License 2.0
- **Fonts:** Fraunces and Atkinson Hyperlegible Next, SIL Open Font License 1.1
- **Card photos:** made with AI

## License

[MIT](LICENSE). Copyright (c) 2026 wA11y Enterprise Inc.

The icons and fonts keep their own licenses, listed above.
