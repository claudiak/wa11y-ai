---
name: wa11y-add-component
description: Plans and builds a new component, or a new variant of one, that matches the wA11y UI Kit 3.2, in Figma or in React, with its states, tokens, description, documentation and accessibility notes. Use it when someone wants to add, create, extend or document a component for wA11y, or asks for something the kit does not have, such as a date picker, a carousel or a rating. Start with this skill before drawing anything. To use existing components in a page, use wa11y-design-screen.
---

# Add a component the wA11y way

A wA11y component is finished when someone can use it well without asking a question. The accessibility decisions come first, because they change the design. Added at the end, they become patches.

These notes match 3.2.0, December 2026. wA11y has a Figma kit, and React components and CSS in https://github.com/claudiak/wa11y-ai, shown in Storybook at https://storybook.wa11y.io/. It is not an npm package. If you can read the kit or the code, trust it over these notes, and copy the pattern of the closest existing component.

Build where the person asked: Figma, code or both. A design describes behavior but doesn't prove it works.

## 1. Check that it is needed

Look at the existing components first, with their "Also known as" names. Then choose the smallest answer:
1. An existing component already does it. Show which one, and stop.
2. A mix of existing components does it. That is a recipe, not a component.
3. An existing component needs one more option.
4. It is really new.

The kit has: Accordion, Alert, Avatar, Badge, Breadcrumbs, Button, Icon Button, Split Button, Menu, Card, Checkbox, Chip (Filter and Removable), Dialog, Dropdown, Error Summary, File Upload, Floating Menu, Footer, Header, Link, Page Layout, Pagination, Progress Bar, Radio, Requirements, Sidebar, Skeleton, Skip Link, Spinner, Stepper, Switch, Table, Tabs, Text Area, Text Field and Tooltip. For AI: AI Helper (Ally), AI Label, AI Status, AI Suggestion, Chat Message and Prompt Field. It doesn't have a Date Picker or a Carousel yet.

## 2. Write the accessibility plan, before drawing

Show it to the person and get a yes before you build. It is much cheaper to change here.

```
Name, and "Also known as":
What it does, in one sentence:
Use it when / use something else when:
Role: the native HTML element first, ARIA only if none fits
Name: where the accessible name comes from
Keyboard: every key, where focus goes, and where it returns
Announced as: the words a screen reader is expected to say
Updates: what changes without focus, and how it is announced
Target: at least 44 x 44px (wA11y rule)
States:
Not only color: what else shows each state
Small screens and zoom: 320px wide and 200%
Reduced motion: only if it moves
Avoid: the mistakes people will make
```

For the keyboard, use the matching pattern in the WAI-ARIA Authoring Practices Guide. If there isn't one, say that the pattern is your proposal and needs testing. If you are unsure of something, write "to test", not a guess.

## 3. States

Use the kit's own names. Only include the states this component can have.

- Pressable: Default, Hover, Focus, Pressed. Add Loading if it starts something that takes time.
- Fields: Default, Hover, Focus, Filled, Error, Error focus, Read only.
- Choices: Selected or Checked, Off and On, as a separate property.

**No Disabled state.** This is a wA11y rule. WCAG allows disabled controls, but people often can't tell why one doesn't work, and with the keyboard they may never find it. Choose by the reason instead:
- **Something is missing:** keep it on, and explain after people press it, such as "You need at least 1".
- **People can see the value but not change it:** Read only.
- **It is already working:** Loading, which also stops people from sending twice.
- **It leads nowhere:** leave it out, as Pagination does with Previous on the first page. Don't remove a control while it has focus, because people lose their place.

One exception: if the control really must be there and can't be used, plan a state called Unavailable. It stays reachable with the keyboard (`aria-disabled`, not `disabled`), a press does nothing, and visible text next to it says why. The kit has no such state yet, so ask the person before you add the first one.

A component that isn't interactive has no Hover, Focus or Pressed state.

## 4. Build in Figma

- Use a component set, with auto layout and variant properties such as `State`, `Type`, `Status` and `Size`.
- Name true or false properties "Has …" or "Is …", such as `Has leading icon`. Use slots for free content.
- Reuse kit components inside, such as Icon Button for Close. Use icons from the Icons page.
- Colors: Theme or User Profile tokens, never Primitives or hex. Use `text/primary`, `text/secondary`, `surface/*`, `border/control` for the edge of a control, `profile/*` when it follows the user profile, and the status groups for a status.
- Layout: `spacing/*`, `radius/*`, `target/minimum` (44), `border/default` (1), `border/strong` (2).
- Lists: in React, a list with no bullets and not inside a `nav` needs `role="list"`. Without it, Safari stops treating it as a list, and VoiceOver may not say how many items there are.
- Focus: `focus/ring`, `focus/width` (3px) and `focus/offset` (2px). On `surface/brand`, text and the ring are `text/on-brand`. Keep it visible on hover and never cut off.
- Text: the kit's text styles, 14px or more (a wA11y rule, WCAG has no minimum). No Fraunces inside components.
- Add a component token only if the value has a meaning of its own, such as `chip/height`. Point it to an existing token and describe it.
- If it looks small, keep the target at 44px around it, as Chip and Checkbox do.

Work in a copy, or on a new page. Don't change existing components or tokens without asking, because other screens use them.

### Build in React

Only if you are in the repository, or a copy of it. Follow its `AGENTS.md` first.
- Make a folder in `src/components` with the component, its CSS and its stories, like the closest existing one. Export it from `src/index.ts`, and import its CSS in `src/styles/global.css`.
- Start from the native HTML element. Don't add a `disabled` prop.
- Use the CSS tokens. Change tokens in `tokens/` and run `npm run tokens`, never by hand in `tokens.css`.
- Write a comment on each prop that says when to use it and what to avoid. AI tools read these too.
- Write a story for each state, and test the keyboard, the focus and the names in the stories.
- Run `npm run lint`, `npm run check:contrast`, `npm run build` and the story tests.

## 5. Describe it

The description travels with the component, and AI tools read it too. Use this structure:

```
One sentence on what it does, and what to use instead.
Also known as: other names.

Role: … Name: …
Keyboard: …
Target: …
Do: … Do not: …
Code: <Name …>   (add "planned" until it exists in the repository)
```

Then make its page like the others, in this order: title, one sentence, "Also known as", COPY ME, Variants (with Theme, and User profile if it changes), Anatomy with numbers, and Accessibility with Keyboard, Screen reader, Contrast and targets, and Avoid.

Write in plain English with short sentences and real examples, such as "Announced as 'Save, button'".

## 6. Check

The 44px target, the 14px text, the exact focus ring and No Disabled are wA11y rules, stricter than WCAG 2.2 AA. Don't call them WCAG requirements.

- [ ] Contrast calculated for each text and background pair in light, dark and every user profile it uses: text 4.5:1, edges and icons with meaning 3:1. Give the numbers.
- [ ] Target measured on every variant: 44 × 44px or more.
- [ ] Focus ring present and not cut off on every interactive variant.
- [ ] Each state is clear in grayscale.
- [ ] Long text wraps, and 320px wide works.
- [ ] No Disabled state, no hex, no Primitives, no text under 14px.
- [ ] Description and page complete.
- [ ] Added to the Changelog, if the person owns the kit.

## 7. Answer

Say what you made and where, what you decided, and what is still open. Say what was tested and how. Screen reader behavior stays "to test" until a person tries it with a real screen reader. Don't say the component is accessible because the checklist is done.

## Example

Request: "Add a Tag I can click to filter."

Good answer: don't build it. Filter Chip already does this, and "Filter tag" is one of its other names. If the tag only describes something, use Badge.
