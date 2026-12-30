---
name: wa11y-design-screen
description: Designs a screen, page, form or AI chat with the wA11y UI Kit 3.2, in Figma or in React, using its real components, tokens, layouts and accessibility rules. Use it when someone asks to design, mock up, build or lay out a screen, form, dialog, list or page with wA11y, or asks which wA11y component to use, even if they only say "make me a sign in page" while working in a wA11y file. To check a screen that already exists, use wa11y-review-screen. To make a component the kit does not have, use wa11y-add-component.
---

# Design a screen with wA11y

wA11y is an accessibility-first design system. It has two parts:
- **The Figma kit**, for design.
- **React components and CSS**, in the repository https://github.com/claudiak/wa11y-ai. See every component in Storybook: https://storybook.wa11y.io/

The components are not an npm package, so never tell people to install one. They were tested manually with VoiceOver and keyboard, but if people find any problems, ask them to [let us know](https://github.com/claudiak/wa11y-ai/issues). The README says what else was checked. Point to it when someone plans to ship them.

These notes match 3.2.0, December 2026, and wA11y changes often. When you can read the Figma file or the code, trust it over these notes, and say if they disagree.

## 1. See what you can do

- **You can edit a Figma file that contains the kit:** build the screen there. People usually need to work in their own copy of the kit, or in a file where the kit is turned on as a library. Never edit the kit's own pages. Add a new page for the screen.
- **You are in the repository, or a copy of it:** build the screen in React, as in "Build in React" below. Do this only when people ask for code.
- **You can only read Figma, or have no connection:** write a build plan someone can follow by hand (format below). Say that you did not build it.
- **The Figma file does not contain the kit:** say so and ask for a copy of it. Don't redraw wA11y components from memory. A drawn copy loses the states, the tokens and the notes.

## 2. Understand the screen

Work out who it is for, the one main task, the user profile (Public, Logged In, Admin or Neutral), the theme and the width. If something is missing, choose a sensible default and say which. Ask only when the answer changes the whole screen.

Then check whether a recipe already covers it. They are on the Recipes page in Figma, and in `src/recipes` in the code:

| Recipe | Use it for |
| --- | --- |
| Error Recipe | Any form where something can be missing or wrong |
| Sign in | Signing in, creating or resetting a password |
| Delete something safely | Removing something people made or need |
| Load content | Waiting, empty results and failed results |
| Search and filter a list | Lists longer than one screen |
| Ask an AI | A chat with an AI, or a question and its answer |
| Suggest alt text | A text the AI proposes and people decide, such as the description of a picture |
| Explain an error in simpler words | Extra help with a rule that is hard to understand. The normal error stays, and is clear without AI |
| Understand a letter | A letter or document in plain words. The original stays, with notes below its sentences |
| When the AI fails or is not sure | Every design with AI |

Some of the AI recipes may be missing in an older copy of the Figma kit. Then follow the code.

Follow its steps, order and "Avoid" list.

For a whole page, start from a template (`src/templates` in the code): User Profile, Chat with Ally, or Help panel. The help panel is a region next to the page on a big screen, and a dialog that covers the page under 1024px. A chat page on a phone has no Floating Menu, because it would cover the field: put the main links in the Menu of the Header.

## 3. Choose components

Read the description of each component before you place it. This table is where to start, not a law. Choose differently when people are better served, and say why.

| Need | Use | Not |
| --- | --- | --- |
| Start an action on this page | Button | Link |
| Go to another page | Link | Button |
| Describe a status or a count | Badge, never interactive | Chip |
| Filter, or remove a chosen value | Chip, always interactive | Badge |
| One choice from a few, about 4 or fewer | Radio Group | Dropdown |
| One choice from many, about 5 or more | Dropdown | Radio Group |
| Several choices, or one yes or no that is saved later | Checkbox | Switch |
| A setting that applies at once | Switch | Checkbox |
| Steps of a form | Stepper | Progress Bar, Pagination |
| A page message | Alert | Dialog |
| An important decision | Dialog | Alert |
| A message about one field | The message on that field | Alert, Tooltip |
| Many problems in a long form | Error Summary, plus the message on each field | Error Summary alone |
| Write a question to an AI | Prompt Field | Text Area |
| Messages in a chat with an AI | Chat Message | Card |
| Say what the AI is doing | AI Status, or the status of Prompt Field | Spinner |
| Say that AI made, changed or suggested something | AI Label | Badge |
| Offer a text the AI proposes for a field | AI Suggestion | Filling in the field |
| Show Ally, the AI helper | AI Helper, only as decoration | A picture that says something the words don't |

The number of choices is only a guide. Radio also works for 6 choices when people need to read and compare them. Dropdown also works for 3 when space is short and people know the choices, such as in a table.

Start with Page Layout and put your content in its slots. In Figma it has four layouts: One column, With sidebar, Form and Dashboard, for Desktop and Mobile.

If nothing fits, say so and combine existing components. Don't invent a new one in the middle of a screen.

### When there is an AI on the screen

- Say in words that it is an AI, and that it can be wrong.
- Use one Ally on the screen, and never one next to each message. In a chat, Prompt Field already brings Ally when you give it a status.
- The words always say what Ally's pose shows, because screen readers skip the picture. Use the Error pose only when the AI failed, never for a mistake people made.
- Start the AI only when people ask, always offer a way to stop it and a way to do the task without it. Never fill in a field without asking.
- Keep the question when the AI fails, and offer Try again. After about 10 seconds, say that it is taking longer.
- Announce the complete answer once, never word by word. Keep focus in the Prompt Field.
- Adding files and voice are only a design. The app must upload the files and turn speech into text. Leave the buttons out if nothing is connected.

## 4. Build

**Colors.** Use tokens, never typed hex values. Use `surface/*`, `text/*`, `border/*`, the status groups (`action/*`, `success/*`, `warning/*`, `destructive/*`, `neutral/*`) and `profile/*`. Never use Primitives such as `rose/600`, because they don't change in dark mode. `border/subtle` is only for decoration, never the edge of a control.

**Modes.** Set Theme, User Profile and Screen on the outer frame. Don't recolor layers by hand. Under 600px wide, set Screen to Mobile so the big headings get smaller.

**Text.** Use the text styles. Fraunces is only for hero text and H1. Everything else is Atkinson Hyperlegible Next. Nothing is smaller than 14px. Use one H1, then headings in order, without skipping a level. Sections of equal importance use the same heading style, because developers often take the heading level from the style.

**Space.** Use `spacing/*` and `radius/*` with auto layout. Page grid: 4 columns from 320px, 8 from 600px, 12 from 1024px. Every page has one width, up to 1440px, and the header and footer follow it. Inside it, reading text sits in the middle, up to 720px, and forms up to 560px.

**wA11y rules.** These are stricter than WCAG 2.2 AA. Follow them in every wA11y screen, but never call them WCAG requirements:
- No text smaller than 14px. WCAG has no minimum size.
- Every control has a target of at least 44 × 44px. WCAG AA asks for 24 × 24px, with exceptions. Links inside a sentence follow the text line.
- Never remove or restyle the 3px focus ring or its 2px gap. WCAG AA only asks for a visible focus.
- Never put two Primary buttons side by side. Use one Primary and make the others Secondary.
- No disabled controls. WCAG allows them. See below.

**Rules for every screen.** Each one protects someone:
- Never use color alone. Add words, and an icon or shape.
- Every field has a visible label. A placeholder is not a label.

**Instead of a disabled control.** People often can't tell why it doesn't work, it can be hard to read, and with the keyboard they may never find it. Choose by the reason:

| Why it can't be used | Do this |
| --- | --- |
| Something is missing or wrong | Keep it on. After people press it, say what is missing |
| People can see the value but not change it | Read only |
| It is already working | Loading. It also stops people from sending twice |
| It leads nowhere, such as Previous on page 1 | Leave it out |
| It really must be unavailable, such as an exam that opens on Monday | First try words in its place: "Opens on Monday". If the control has to stay, keep it reachable with the keyboard, and say why in visible text next to it |

The kit does not have that last control yet, in Figma or in React. Say so, and write it in the notes for the developer: `aria-disabled="true"` instead of `disabled`, still reachable with Tab, a press does nothing, and the reason is linked with `aria-describedby`.

**Words.** Start button labels with a verb and name the thing: "Delete file", not "Yes". Links make sense when read alone: never "Click here". When a card or row already shows what a button is about, keep the visible label short: "Join". Write the full screen reader name in the notes, starting with the visible word: "Join Blue Lake". Errors say what to do: "Enter your email", not "Invalid". Don't ship sample text such as "Label" or "Lorem ipsum".

**Forms.** One column of fields. A form is short when it has up to about five fields and people see them all without scrolling. After pressing the button, focus goes to the first field with an error. If people need to scroll, even only on mobile, treat it as a long form at every width: focus goes to an Error Summary at the top. Keep everything people typed.

### Build in React

- Read the component's `.tsx` file and its stories in `src/components` before you use it. The comments on the props are the rules. The `Code:` lines in Figma can be older than the code.
- Import components from `src/index.ts`, and load `src/styles/global.css` once.
- PageLayout uses `layout="one-column"`, `"form"` or `"full"`. Use `full` for a sidebar or a dashboard.
- There is no `disabled` prop, and `aria-disabled` is not supported yet. Use `loading`, `error` or `readOnly`, and don't add a prop for it.
- For a chat, start from `src/recipes/AskAnAi.stories.tsx`. Give `PromptField` a `status`, and the complete `answer` when it is ready, so screen readers hear it once. The components show the design. The app connects the AI.
- Give short repeated buttons a full `aria-label` that starts with the visible word: `<Button aria-label="Join Blue Lake">Join</Button>`.
- Move focus and keep what people typed, as the recipe says. The Error Recipe has a working example in `src/recipes`.
- Use the CSS tokens, never typed colors.
- Run the repository's checks: `npm run lint`, `npm run build` and the story tests. Say which ones you ran.

## 5. Design the states, not only the happy path

Include the ones this screen can really have: errors, loading, empty, failed, and the mobile width. If you leave one out, say so.

## 6. Check your own work

Look at a picture of the result, then check:
- Every control is a kit instance or a wA11y component, not detached or redrawn.
- No typed hex colors, no Primitives, no text under 14px.
- The choices in the table above are right, or you can say why you chose differently, especially Badge and Chip, Button and Link.
- The reading order makes sense from top to bottom.
- Nothing is cut off at the mobile width.

Fix what you find before you answer.

## 7. Answer

Keep it short, in plain words:
1. What you made, with a link.
2. Choices you made for them.
3. Notes for the handoff: focus order, the screen reader names of icon-only buttons and of repeated buttons such as "Join", and what gets announced.
4. What is not tested. A design can't show keyboard or screen reader behavior. In code, automated checks find only some problems, and a person still has to test with a screen reader. Never call a design "accessible" or "WCAG compliant" because it uses wA11y.

**Build plan, when you can't edit Figma**

```
Screen: name, width, Theme, User Profile, Screen
Page Layout: which one

| Order | Component | Settings | Text |

States to add:
Focus order:
Names and announcements:
Not tested:
```

Use only component, property and option names that exist in the kit. If you can't check a name, mark it "check in the kit".

## Example

Request: "A page where people cancel their newsletter."

Good result: a Page Layout, One column, with an H1, "Stop the newsletter", one sentence that says what will change, a Destructive Primary Button, "Stop the newsletter", and a Secondary Button, "Keep the newsletter". A success Alert confirms it and offers a way back. No "Are you sure?", no "Yes" and "No", and no grayed-out button.
