---
name: wa11y-review-screen
description: Reviews a screen for accessibility against WCAG 2.2 AA and the stricter wA11y UI Kit rules, and gives a short list of problems with who is affected and how to fix each one. Use it when someone asks to review, check, audit or critique the accessibility of a Figma frame, a screenshot, a mockup or a flow, or asks "is this accessible?", about contrast, target sizes, focus, labels or error messages, even if the screen was not made with wA11y. It reviews and does not change the design. To create a screen, use wa11y-design-screen.
---

# Review a screen for accessibility

Give people a review they can act on today: the few problems that matter most, measured where possible, with a clear fix. Be honest about what a picture can't show.

These notes match wA11y UI Kit 3.1.0, December 2026. If you can read the Figma kit or the code at https://github.com/claudiak/wa11y-ai, trust it over these notes.

## 1. Know what you are looking at

- **A Figma frame you can read:** measure it. Read sizes, colors, text, component names and variables from the layers, and look at a picture of it too.
- **A screenshot only:** you can judge words, order and obvious problems. Sizes depend on the scale of the picture, and colors read from it are estimates. Say "looks low, measure it" instead of giving an exact number.
- **A page that runs in a browser you can use:** also press Tab through it, check where focus goes, read the names and roles in the accessibility tree, and make the window 320px wide. Say exactly what you tried.
- **Not made with wA11y:** review it with WCAG 2.2 AA. Offer the wA11y rules as advice, not as mistakes.

Don't change the design. Offer to fix it after the review.

## 2. Keep two kinds of findings apart

People need to know what is a standard and what is a house rule. Never report a wA11y rule as a WCAG failure.

| Topic | WCAG 2.2 AA | wA11y rule |
| --- | --- | --- |
| Text contrast | 4.5:1, or 3:1 for large text: 24px, or 18.66px bold (1.4.3) | The same |
| Edges of controls, icons with meaning | 3:1 (1.4.11) | The same |
| Target size | 24 × 24px, with exceptions for spacing and links in a sentence (2.5.8) | 44 × 44px, except links in a sentence |
| Text size | No minimum. It must zoom to 200% (1.4.4) | 14px or more |
| Disabled controls | Allowed, and free from contrast rules | Not used. Keep the control on and explain, or use Read only or Loading. If it must be unavailable, people can still reach it with the keyboard, and visible text says why |
| Focus | Visible, and not fully covered (2.4.7, 2.4.11) | 3px ring with a 2px gap, black in light mode and white in dark mode |
| Color alone | Not allowed (1.4.1) | The same. Add words, and an icon or shape |

## 3. Check

**See it**
- Contrast of every different text and background pair, including placeholders, text over pictures, and dark mode if it exists. Calculate it from the real colors. Don't guess by eye.
- Edges of fields, checkboxes and icons with meaning.
- Meaning shown by color alone: errors, required fields, selected items, links in a sentence, charts.
- Layout at 320px wide, if a small version exists.

**Use it**
- The size of the area people press, not only the icon inside it.
- Focus states exist for each kind of control.
- The order people would Tab through makes sense.
- Nothing works only by hover, drag or a time limit.

**Understand it**
- One H1, and headings in order. Compare the text style of each section title: equal sections should use the same one.
- Every field has a visible label that stays while typing.
- Buttons and links make sense alone, or with the card or row around them.
- Short repeated labels, such as "Join" on every card, are fine, because the card gives the context. Don't ask for longer visible text. Check only that the notes give each one a full screen reader name that starts with the visible word, such as "Join Blue Lake". It helps people who jump from button to button and skip the title. If the names are written, there is nothing to report. If not, it is an Improvement.
- Errors name the field and say how to fix it. Nothing people typed is lost.
- Icon-only buttons have a name written in the notes.
- Pictures have alternative text, or are marked as decoration.

**If there is an AI on the screen**
- Words say that it is an AI, and that it can be wrong. A sparkle icon alone is not enough.
- What AI made, changed or suggested is marked in words, before the content.
- Words say what the AI is doing, not only a picture, a color or moving dots. On a page that runs, the changes are announced without moving focus (4.1.3), and the answer once, not word by word.
- People can stop the AI, try again without writing the question again, and do the task without it.
- Nothing is filled in or sent before people agree.

Most of these are good practice, not WCAG. Report them as Improvements, unless someone can't finish the task.

**If it uses wA11y**
- Controls are kit instances or wA11y components, not detached or redrawn, with token colors and no Primitives.
- Fraunces only on hero text and H1.
- Badge is never interactive. Chip always is.
- Button starts an action. Link goes somewhere.
- A few choices usually use Radio, and about 5 or more use Dropdown. This is a starting point: report it only when the choice makes the task harder.
- A setting that applies at once uses Switch. A form that is saved uses Checkbox.
- No two Primary buttons side by side.
- A short form sends focus to the first error. A long one sends it to an Error Summary.
- One Ally on the screen, and never one next to each message.
- A Dialog names the action on its buttons. An Alert doesn't disappear on its own.

## 4. Decide what matters

- **Blocker:** someone can't finish the task.
- **Serious:** someone can finish, but with real difficulty, or it fails WCAG 2.2 AA.
- **Improvement:** a wA11y rule or good practice.

Check each finding again before you write it. Is the layer visible? Is the text large? Is the small icon inside a bigger target? A wrong finding costs trust, so remove what you can't support. If there are few problems, say so. Don't add small ones to make the list longer.

## 5. Report

Lead with the answer. Put the most important problem first, and join repeated problems into one finding.

```
## Result
One or two sentences: the main problem, and how many of each kind.

## Problems
### 1. Short name of the problem (Blocker, Serious or Improvement)
Where: the layer or place
What: what you measured or saw
Who it affects: the people, and what happens to them
Fix: the exact change, with the token or component to use. Link its page in Storybook if it helps: https://storybook.wa11y.io/
Rule: WCAG number and name, or "wA11y rule"

## What works well
Up to three real things, so people keep them.

## Not checked
What this review could not see.
```

Always include "Not checked". In a design, that means at least keyboard use, screen reader output, zoom and real code. On a page that runs, it means at least a real screen reader, unless a person used one. Never say a screen "passes WCAG" or "is accessible". Say "I found no problems in what I could check". Suggest testing with disabled people when the screen matters.

## Example of one finding

### 1. The error is only a red outline (Serious)
Where: Email field, state "Error"
What: the outline changes from gray to red. There is no icon or message.
Who it affects: people who don't see the difference between red and gray, and people using a screen reader. They don't know what stopped them.
Fix: use Text Field with State = Error, and write "Enter your email" as the Error message.
Rule: WCAG 1.4.1 Use of Color, 3.3.1 Error Identification
