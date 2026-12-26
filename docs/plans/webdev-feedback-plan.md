# Plan: r/webdev feedback, part 2

Status: proposal. Nothing here is built. Each part needs Nic's approval.
Date: 26 December 2026. Branch: `fix/webdev-feedback`.

Part 1 (on this branch) fixed the bugs: slow nav jumps, phone scrolling, blurry headlines, nav order and the band size. This plan covers the three questions that change what the site is.

## Summary of recommendations

| Question | Recommendation |
|---|---|
| a. Section order | Lead with work: client demos, then products with Job Toast, El Form and Cerebro first. Put a "why hire me" line and two buttons in the intro. Move writing, music, newsletter and the Atlas to the end. |
| b. Scroll | Move to native scroll with the scene art behind it. Keep a visible "Reduce motion" switch. |
| c. Donation button | Take it off the home page and the Atlas contact panel. Keep it on the free tools' own pages. |

## a. Engineering first

### The problem

A hiring manager lands on a name, "Software engineer and composer", and a map of 11 places to go. Nothing says why to hire Nic. The first product shown is Chimera, a game. Job Toast is 7th and El Form is 8th of the 8 projects. "Work with me" is section 10 of 12.

### Section order

| # | Current | Proposed | Why |
|---|---|---|---|
| 1 | Intro | Intro, with the "why hire me" line | Answers the question in the first screen |
| 2 | About | Client demos (Showcase) | Work that can be clicked straight away |
| 3 | Projects | Products (Projects) | Job Toast, El Form, Cerebro first |
| 4 | Showcase | About | Who built it, once the work has earned the interest |
| 5 | Tools and games | Work with me | The offer |
| 6 | Essays | Contact | The action, right after the offer |
| 7 | Creative | Tools and games | Still engineering, but lighter |
| 8 | Newsletter | Changelog | Shows steady shipping |
| 9 | Changelog | Essays | Writing about engineering |
| 10 | Work with me | Newsletter | For people who want to follow along |
| 11 | Contact | Creative | Stories and music |
| 12 | Atlas | Atlas | Stays as the closing piece |

Contact in the middle can feel early, so the header should also carry a small "Contact" link that is always visible.

### Order inside Products

| Current | Proposed |
|---|---|
| Chimera, Cerebro, Brain Atlas, GalAtlas, Polis Atlas, Infinite Atlas, Job Toast, El Form | Job Toast, El Form, Cerebro, Brain Atlas, Polis Atlas, GalAtlas, Infinite Atlas, Chimera |

Each of the first three needs one line on the engineering problem it solved. Those lines need facts from Nic. They should not be guessed.

### Draft "why hire me" lines

**Option 1, proof first (recommended)**

> I build and ship complete products. Job Toast, El Form and Cerebro are live, so you can try my work before you talk to me.

**Option 2, scope first**

> I take features from idea to release: the interface, the API integrations and the automation behind them.

**Option 3, for teams**

> A product engineer who can own a feature end to end, explain the tradeoffs, and leave your team with code it can maintain.

Option 1 is recommended because a visitor can check it. It should go live only if all three products are open to try on the day it ships.

Buttons under the line: "See the work" (jumps to Client demos) and "Contact me" (jumps to Contact). The landing map of nodes moves below the buttons, or goes on phones.

The demos in Showcase should stay clearly labelled as demos, so nobody takes them for paid client work.

### What changes in the code

- `src/components/scroll/data/content.ts`: `SCENES`, `GRAVITY_NODES`, `PRODUCTS` and the hero copy. Node numbers already follow `SCENES` after part 1.
- `src/components/scroll/ScrollScenes.tsx`: the `components` array, which must match `SCENES`.
- Desktop node positions in `scroll.css`, so the map still reads clockwise.
- The tests and the browser harness that name the old order.
- Best done as its own branch, before the scroll work in part b.

## b. Scroll-jacking

### What happens today

The page does use the browser's scroll, but every section is pinned to the screen. Each one takes three screens of scrolling, and for 60% of that distance nothing moves. The page is about 34 screens long for 12 sections. That is why it feels hijacked even when the wheel is not blocked. A few areas, such as the newsletter reader and its ring, do also catch the wheel.

Part 1 made jumps and phones reliable. It did not change this model.

### Options

| | 1. Native scroll, scenes behind | 2. Reduced or plain mode | 3. Scroll-jacking on desktop only |
|---|---|---|---|
| What it is | Sections stack and scroll as on a normal page. The star field, planets and colours move behind them with the scroll position. | Today's site stays the default. A switch gives a plain stacked page. | Phones get the native page. Desktop keeps pinned scenes. |
| Answers the complaint | Yes, for everyone | Only for people who find the switch | Only on phones. Desktop visitors keep the problem |
| Accessibility | Best: Find in page, screen readers, keyboard, zoom and links all work as expected | Good in plain mode, unchanged in the default | Mixed |
| Keeps the look | Most of it. The fly-through between sections becomes softer. | All of it | All of it on desktop |
| Work | Largest. Layout, carousels and the browser checks need changes. | Smallest. Calm motion and a no-JavaScript stacked layout already exist to build on. | Large, and it leaves two layouts to maintain for good |
| Main risk | Some of the wow effect is lost if the background is too quiet | The top complaint stays true for most visitors | Bugs that exist in only one of the two |

### Recommendation

Choose option 1, and include the switch from option 2.

Suggested steps, each one reviewable on a preview:

1. **Plain mode.** Turn the existing no-JavaScript layout into a real stacked mode. Turn it on for people whose system asks for reduced motion, and add a visible "Reduce motion" switch that is remembered.
2. **Native scroll.** Make the stacked layout the default. Drive the star field and planets from the scroll position. Let headlines form from particles once, as they enter, then stay as real text.
3. **Remove the traps.** Stop catching the wheel in the newsletter ring and the reading cards. Keep the arrows, buttons and sideways swipes.
4. **Clean up.** Remove the pinning, the hold zones, and the phone settling added in part 1, which native scroll does not need.

Done means: one wheel notch always moves the page, no section needs more scrolling than its own content, Find in page reaches every section, Tab follows reading order, and the page works at 200% zoom.

If step 1 alone ships, that is already a fair answer to the accessibility part of the complaint.

## c. The donation button

"Support" (Buy Me a Coffee) sits in the header row beside GitHub and LinkedIn on every section, and in the Atlas contact panel.

| | Keep it | Move it | Remove it everywhere |
|---|---|---|---|
| For | Costs nothing, already built | The hiring pages carry one message, and users of free tools can still say thanks | Simplest |
| Against | It competes with "Contact" and asks for money from someone deciding whether to pay a salary or an invoice. It is also the only item in that row with a word beside it, so it draws the eye first. | Needs a link on each tool's page or README | Loses goodwill from users of the free plugins |

**Recommendation: move it.** Take it off the home page and the Atlas contact panel. Put it on the pages or READMEs of the free tools, such as Brain Atlas and El Form. Use the freed space in the header for the "Contact" link from part a.

## Suggested order of work

1. Donation button. Small and independent.
2. Section order and the "why hire me" line. Needs Nic's choice of line and product facts.
3. Plain mode and the motion switch.
4. Native scroll, then the clean up.

## Decisions needed from Nic

1. Is the proposed section order right, with Contact at 6?
2. Which "why hire me" line, or what should change in it?
3. One true sentence each on Job Toast, El Form and Cerebro: the problem solved, and any numbers that can be made public.
4. Native scroll as the default: yes, or plain mode only for now?
5. Donation button: move, keep or remove?
