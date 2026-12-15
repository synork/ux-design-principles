---
name: ux-design-principles
description: "Design, build, restyle or review product UI: app screens, dashboards, tables, forms, settings, onboarding, navigation, modals, search, empty, loading and error states. Use it whenever someone wants an app, tool or component that people will look at and click, or says a screen looks cluttered, confusing, generic, ugly or unprofessional, even if they never say UX or design. Not for logic-only code changes, backend work, marketing pages, slides or print."
---

# UX Design Principles

A first draft from a prompt is usually tidy and empty: nobody decided anything. This skill makes you decide, then checks the result by measuring it.

**What wins, in order:** the user's explicit request, then their design system or brand, then this skill. Accessibility is checked in every case: if a supplied colour fails contrast, use it, and tell the user the measured ratio and the nearest value that passes. If a visual-style skill is also active, let it choose the look and use this one for structure, states, sizes and checks.

## 1. Decide before drawing

Answer these in a line each, and share them briefly with the result so the user can disagree:

- **Moment.** Who is using this, where, and in what state? Half asleep, on site in gloves, forty times a day at a desk? The moment changes the design: an alarm that is easy to dismiss in bed has failed at its job.
- **Question.** People arrive with one question or task and hunt for the answer. What is it here? That gets the top spot.
- **Idea.** One idea that every screen obeys, such as "calm sunrise" or "nothing needs a second look". It settles later choices on colour, copy and motion.
- **Opinion.** What will this make easy, and what will it make slightly harder on purpose? A field everyone can see gets filled in by everyone. Put rarely needed fields one step away.
- **Cut.** Name what you are leaving out. Given many references, pick one direction and drop the rest: averaging them produces mismatched parts.

If the request is small, such as one button, skip to the rules that apply.

## 2. Structure

- **Let the data choose the form.** Events over time become a timeline, a fixed set of values becomes chips, comparable numbers become a right-aligned column, parts of a whole become a bar. Don't default to a grid of cards.
- **Build on edges.** Line content up on shared left and right edges. Reach for a container only when alignment and spacing can't show the group. Avoid borders inside borders.
- **Space shows what belongs together.** The gap inside a group is clearly smaller than the gap around it.
- **Break up sameness, not just length.** A dense list scans well when rows have groups, faces, icons or status. More white space alone only makes it longer.
- **Show or hide by frequency.** Constant use: visible with a label. Occasional: a menu or popover. Rare: settings. Anything revealed on hover must also be reachable by keyboard and touch.
- **Familiar first.** Use the pattern people know from other apps. Spend novelty on the one place that serves the idea.

## 3. Emphasis

Emphasis is the difference between a thing and its neighbours, so it comes mostly from quieting the neighbours.

- One filled primary action per view or pane. Secondary actions are outlined, text or icon.
- Default and off values stay grey. Only what changed, needs attention or is selected gets colour.
- Combine size, weight and colour before adding another font size.
- Accent colour marks action and selection. It is not for prices, headings, icons or every chart.
- Red means danger or error, so "Log out" is not red. Never signal with colour alone: add a word, icon or shape.

## 4. Colour and type

**Read `references/tokens.md` before choosing sizes, spacing or colours.** It holds every number this skill uses.

With a shell, generate the palette rather than estimating it. Every pair it prints is already checked, in light and dark. The scripts sit in this skill's own folder, so call them by full path from the user's project:

```bash
python3 <skill folder>/scripts/palette.py --hue 160          # no brand given: choose the hue from the product
python3 <skill folder>/scripts/palette.py --brand "#e11d48"  # brand given: kept exactly as supplied
python3 <skill folder>/scripts/palette.py --check "#78716c" "#f5f5f4"
```

With no brand, don't reach for stock blue on grey. Choose a hue you can justify in a few words.

## 5. States, words and the parts nobody draws

**For anything interactive, read `references/interaction.md`** (states, loading, menus, keyboard, motion). **For a specific kind of screen, read its section in `references/patterns.md`**: forms, onboarding, search, dashboards, tables, lists, navigation, settings, messaging, payments, tracking, empty states.

- Every action gets a visible response. Cover loading, empty, error and success for anything that fetches or saves.
- Use semantic HTML: `button`, `a`, `label`, `input`, `nav`. A clickable `div` can't be reached by keyboard.
- Button text names the result: "Save changes", not "Submit". Don't repeat what the heading already says.
- A headline must be true when read alone, because many people read nothing else. "Nothing to read" beside an unread mail is wrong even if the line below explains it. Say "No mail selected".
- Icons without a label need a tooltip and an accessible name. Keep one icon family per area.

## 6. Don't manipulate

Persuasion advice often slides into tricks. These make numbers look good and cost trust, so leave them out, and say so if asked for one:

- Progress that claims work nobody did. Counting a step the user really finished is fine.
- Invented scarcity, countdowns or activity, and loading messages about work that isn't happening.
- Dismiss buttons that shame ("No, I like losing money"), or a harder path to decline than to accept.
- Hiding a result the user has already earned until they sign up. Show something useful, then offer to save it.
- Pre-ticked consent, marketing or paid extras. Smart defaults are for the user's benefit.

## 7. Check before you finish

Run the audit on any HTML you can open. It measures contrast, target sizes, labels, focus and type sizes:

```bash
python3 <skill folder>/scripts/audit.py page.html --width 390
python3 <skill folder>/scripts/audit.py page.html --width 1280 --dark
```

Without Playwright, paste `scripts/audit.js` into a browser console. With neither, check pairs against `tokens.md`, and say that you did not measure.

The audit can't judge meaning, so look at the screens yourself:

- **Do they agree?** Counts, names and statuses match everywhere. "All caught up" beside "Unread 2" is a bug, and so is "file attached" with no file.
- **Where am I?** The current tab, open item and active filter are marked, including in list-and-detail layouts.
- **Is anything covered?** Scroll to the end: floating buttons, toasts and bars must not hide the last row.
- **What if?** Try a long name, zero items, 1,000 items, a failed request and a 360px screen.
- **One icon, one meaning.**
- **What can go?** Remove one thing that doesn't serve the question.

Then tell the user what you decided, what you measured and what you couldn't check. Don't call anything accessible beyond what was tested.

## Reviewing an existing screen

List findings first. Don't rewrite until asked. For each one give the place, the evidence (a measured number if there is one), what it costs the user, and the fix. Rank them:

1. Blocks the task, loses data, or misleads
2. Unusable for some people: contrast, focus, labels, target size
3. Wrong emphasis or order for the main question
4. Missing states or inconsistent parts
5. Polish

If something is fine, say so briefly. Don't invent problems. From a screenshot, say that contrast and focus are estimates. Finish by offering to fix the top items.
