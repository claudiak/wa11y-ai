![Red cover for wA11y UI Kit, version 3.1.0. The tagline reads: Accessibility-first. AI-ready. Universal by design. Below are the MIT license, a note to like the file in Figma, links to GitHub and Storybook, and Created by Claudia Kich. On the right, Ally, the AI helper, faces the title: a smiling capybara with round glasses and a purple scarf with the wA11y logo. Faded behind Ally are sample components from the kit.](docs/images/wa11y-ui-kit-cover.webp)

# wA11y UI Kit 3

An open source, accessibility-first design system for people and AI tools. In the design kit, every component comes with notes for keyboard, screen reader and contrast, so accessibility is part of the design from the start.

[Get the Figma kit](https://www.figma.com/community/file/1719602231492888869/wa11y-ui-kit-3-0) · [See the components in Storybook](https://storybook.wa11y.io/) · [Test them all in one page](https://storybook.wa11y.io/kitchen-sink/) · [Website](https://wa11y.io) · [More of my work](https://www.claudiakich.com)

## Current state

| Part | Status |
| --- | --- |
| [Figma design kit](https://www.figma.com/community/file/1719602231492888869/wa11y-ui-kit-3-0) | Version 3.1.0. New: components for screens where people work with AI |
| React components and CSS | Version 3.2.0. New: AI recipes, a chat page and a help panel |
| [Storybook](https://storybook.wa11y.io/) | Online. Shows the components, recipes and page templates, in light and dark mode |
| [AI skills](#use-with-ai) | Version 3.2.0. New: the AI recipes and templates. Tried on small examples only |

**What has been checked:** text contrast, focus rings and target sizes were measured in the design. In code, every example in Storybook passes automated accessibility checks.

It was tested manually with VoiceOver and keyboard, but if you find any problems, please [let us know](https://github.com/claudiak/wa11y-ai/issues)! This was version 3.1. The AI recipes and templates of 3.2 are newer, and so far they passed the automated checks and a keyboard check.

## Help us test

The [Kitchen Sink](https://storybook.wa11y.io/kitchen-sink/) is a demo dashboard that uses every component, with example data. Try it with your keyboard, your screen reader, zoom, or only your eyes. The list at the end of the page says where each component is, and what to try.

Found a problem? [Open an issue](https://github.com/claudiak/wa11y-ai/issues/new), and tell us which component it is, what happened, and what you used, such as "VoiceOver with Safari on a Mac". Issues are public, so please don't add private information.

## Built in code so far

- **Foundations:** colors, typography, layout and icons
- **Components:** Accordion, Alert, Avatar, Badge, Breadcrumbs, Card, Chip, Dialog, Link, Pagination, Progress Bar, Skeleton, Spinner, Stepper, Table, Tabs and Tooltip
- **Page parts:** Logo, Header, Sidebar, Floating Menu, Footer and Page Layout
- **Buttons:** Button, Icon Button, Menu and Split Button
- **Forms:** Checkbox, Dropdown, Error Summary, File Upload, Radio, Requirements, Switch, Text Area and Text Field
- **AI:** AI Helper (Ally), AI Status, AI Label, Chat Message, Prompt Field and AI Suggestion. Adding files and voice are ready as a design: your app does the upload and turns speech into text
- **Recipes:** form errors, sign in, delete something safely, load content, search and filter a list, ask an AI, suggest alt text, explain an error in simpler words, understand a letter, and when the AI fails or is not sure
- **Kitchen Sink:** one dashboard with every component working together
- **Templates:** a full page for each user profile, a chat with Ally, and a help panel next to a form, for desktop and mobile

## What's inside the design kit

- More than 30 components, with an example to copy on each page
- Light and dark mode, working with four user profiles
- Design tokens for color, type, space, corners and focus
- Six AI components: AI Helper, AI Status, AI Label, Chat Message, Prompt Field and AI Suggestion
- Five recipes: form errors, sign in, delete something safely, load content, and search and filter a list
- Page templates for desktop and mobile that you can play

## Use with AI

Skills are short guides that teach an AI tool how to work with wA11y. There are three, and each one is a single text file:

| Skill | What it does |
| --- | --- |
| [Design a screen](skills/wa11y-design-screen/SKILL.md) | Builds a screen with wA11y components, tokens and recipes, in Figma or in React |
| [Review a screen](skills/wa11y-review-screen/SKILL.md) | Finds accessibility problems, says who they affect and how to fix them. It keeps WCAG 2.2 AA and the stricter wA11y rules apart |
| [Add a component](skills/wa11y-add-component/SKILL.md) | Plans the accessibility first, then builds a component that matches the others |

A skill helps, but it doesn't make a screen accessible by itself. Check the result, and test it with people.

### Add them to Claude

1. [Download this repository](https://github.com/claudiak/wa11y-ai/archive/refs/heads/main.zip) and unzip it.
2. Open the `skills` folder, and compress each skill folder into its own ZIP file.
3. Upload each ZIP in Claude. The [Claude help page](https://support.claude.com/en/articles/12512180-use-skills-in-claude) shows where, and what to turn on first.

In Claude Code, run this inside your project instead:

```bash
git clone --depth 1 https://github.com/claudiak/wa11y-ai.git /tmp/wa11y-ai
mkdir -p .claude/skills
cp -R /tmp/wa11y-ai/skills/wa11y-* .claude/skills/
```

### Add them to Figma

In the Figma agent, choose **Skills**, then **Add skill**, and upload the `SKILL.md` file of the skill you want. The [Figma help page](https://help.figma.com/hc/en-us/articles/40283639496599-Custom-skills-for-Figma-Make) has the details.

### Try it

- "Design a contact page with wA11y, for desktop and mobile."
- "Review this screen for accessibility."
- "Add a quantity field to wA11y."

## Run Storybook on your computer

You can also [open it online](https://storybook.wa11y.io/), with nothing to install.

You need [Node.js](https://nodejs.org) 22.12 or later.

```bash
git clone https://github.com/claudiak/wa11y-ai.git
cd wa11y-ai
npm install
npm run storybook
```

Then open http://localhost:6006. For only the Kitchen Sink, use `npm run dev`.

## Feedback

Found an accessibility problem, or something that isn't clear? Please [open an issue](https://github.com/claudiak/wa11y-ai/issues).

## Credits

Created and maintained by [Claudia Kich](https://www.claudiakich.com).

The design kit uses:

- **Icons:** Material Icons and Material Symbols by Google, Apache License 2.0
- **Fonts:** Fraunces and Atkinson Hyperlegible Next, SIL Open Font License 1.1
- **Card photos:** made with AI

## License

**Code:** [MIT](LICENSE). Copyright (c) 2026 wA11y Enterprise Inc.

**Ally, the capybara, and the pictures of Ally:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). You can share and change them, also in commercial work, if you credit Claudia Kich and link to [wa11y.io](https://wa11y.io). [See an example of the credit](docs/images/LICENSE.md).

The icons and fonts keep their own licenses, listed above.
