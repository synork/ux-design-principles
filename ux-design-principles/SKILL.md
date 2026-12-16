---
name: ux-design-principles
description: "Design, build, restyle or review product UI: app screens, dashboards, tables, forms, settings, onboarding, navigation, modals, search, empty, loading and error states. Use it whenever someone wants an app, tool or component that people will look at and click, or says a screen looks cluttered, confusing, generic, ugly or unprofessional, even if they never say UX or design. Not for logic-only code changes, backend work, marketing pages, slides or print."
---

# UX Design Principles

A first draft from a prompt is usually tidy and empty: nobody decided anything. This skill makes you decide, then measures the result.

**What wins, in order:** the user's explicit request, then their design system or brand, then this skill. Accessibility is checked in every case: if a supplied colour fails contrast, use it, and tell the user the measured ratio and the nearest value that passes. If a visual-style skill is also active, let it choose the look and use this one for structure, states, sizes and checks.

## 1. Ask, then decide

**Settle what is being made.** A picture of a UI, a clickable demo, or a working app? Saving, undo and keyboard rules apply in full only to a working app. A demo has to be honest about what is pretend.

**Ask first, once.** Ask up to three questions in one message, only ones whose answer would change the design: who uses it and where, what they do most often, which look they want. Offer a suggested answer to each, so the user can reply "go". Skip this when the request already answers them, the job is small, the user said to just do it, or nobody is there to answer. Then state what you assumed.

Then answer these in a line each, and share them briefly with the result so the user can disagree:

- **Moment.** Who is using this, where, and in what state? Half asleep, on site in gloves, forty times a day at a desk? An alarm that is easy to dismiss in bed has failed at its job.
- **Question.** People arrive with one question or task and hunt for the answer. What is it here? That gets the top spot.
- **Idea.** One idea that every screen obeys, such as "calm sunrise" or "nothing needs a second look". It settles later choices on colour, copy and motion.
- **Opinion.** What will this make easy, and what will it make slightly harder on purpose? A field everyone can see gets filled in by everyone. Put rarely needed fields one step away.
- **Cut.** Name what you are leaving out. Given many references, pick one direction: averaging them produces mismatched parts.

**Then look at examples.** `examples/good` and `examples/bad` hold screens that a person sorted by eye. `examples/new` holds newer ones nobody has judged yet. Read `references/examples.md`, open two or three photos, and borrow a decision, never the colours, layout or wording.

If the request is small, such as one button, skip to the rules that apply.

## 2. Structure

- **Let the data choose the form.** Events over time become a timeline, a fixed set of values becomes chips, comparable numbers become a right-aligned column, parts of a whole become a bar. Don't default to a grid of cards.
- **Build on edges.** Line content up on shared left and right edges. Use a container only when alignment and spacing can't show the group.
- **Space shows what belongs together.** The gap inside a group is clearly smaller than the gap around it.
- **Break up sameness.** A dense list scans well when rows have groups, faces, icons or status.
- **Show or hide by frequency.** Constant use: visible with a label. Occasional: a menu or popover. Rare: settings. Anything revealed on hover must also be reachable by keyboard and touch.
- **Show the whole main thing.** If the screen is about 15 steps, 7 days or one board, all of it should be visible at once on the smallest screen you target. When it doesn't fit, **change how people control it. Don't shrink it until it can't be tapped, and don't push half of it out of sight.** Fifteen thin rows can be one strip you drag a thumb along.
- **Count the taps** for the job people do most. If it takes more than two or three, move its control up to the first screen.
- **Familiar first.** Use the pattern people know. Spend novelty on the one place that serves the idea.

## 3. Emphasis

Emphasis comes mostly from quieting the neighbours.

- **Plain is not the goal.** The commonest reason a tidy screen was rejected was "boring": equal rows, equal cards or three equal numbers on white or grey. Decide what the eye hits first and make it win clearly, by size, by colour or by being the only picture.
- **Match the form to the visit.**
  - *A glance on a phone for one answer* (next bus, after a run): the answer is the screen. One real colour can fill the ground, with the action under it.
  - *A computer* is not a big phone. One giant number or sentence on a colour usually lost there. Use the width for the thing itself: the map, the pages, the preview of what is being edited, the next item in reach.
  - *A familiar tool* (chat, shop, photos, notes, music): keep the layout people know, do it cleanly, and let real content carry it.
  - *Working through a list* (invoices, support, errors): group by what to do next, light up only what is wrong, and offer the next step there.
- **Give people something real to look at** where the subject has it: the cover, the photo, the map, a live preview. Never a decorative stand-in.
- Use content a real person would write, with sums that add up. Placeholder text hides problems.
- One filled primary action per view or pane. Secondary actions are outlined, text or icon.
- Default and off values stay grey. Only what changed, needs attention or is selected gets colour.
- Accent colour marks action and selection. It is not for prices, headings, icons or every chart.
- Red means danger or error, so "Log out" is not red. Never signal with colour alone: add a word, icon or shape.

### Make one thing great and decorate nothing else

Generated screens look alike because they spread small decoration evenly. Spend that effort on the main thing, then remove what you can't justify:

- Tiny capital labels above every section
- Every item in its own bordered, rounded box, or boxes inside boxes
- Glows and gradients on near-black, and blue-to-purple anything (a dark screen with flat colour is fine)
- A row of big numbers with nothing to compare them to, or emoji used as icons
- Features nobody asked for, added to fill space
- Controls that only pretend to work, such as a "Saved" message when nothing was saved

## 4. Colour and type

**Read `references/tokens.md` before choosing sizes, spacing or colours.** It holds every number this skill uses.

With a shell, generate the palette rather than estimating it. Every pair it prints is already checked, in light and dark. The scripts sit in this skill's own folder, so call them by full path from the user's project:

```bash
python3 <skill folder>/scripts/palette.py --hue 160          # no brand given: choose the hue from the product
python3 <skill folder>/scripts/palette.py --brand "#e11d48"  # brand given: kept exactly as supplied
python3 <skill folder>/scripts/palette.py --check "#78716c" "#f5f5f4"
```

With no brand, take the hue from something in the product, and name that thing: "the green of the bin lorries". "Not the usual blue" is not a reason.

**Four text sizes in an app, plus one large figure if it is the answer.** Pick them before writing any CSS and name them as variables. Use two weights, and set `b`, `strong` and headings to the heavier one: browsers make them 700 by default, which quietly adds a third.

## 5. States, words and the parts nobody draws

For a clickable demo or a working app, read `references/interaction.md`: states, menus, keyboard, motion. `references/patterns.md` has a short section for each kind of screen: read the ones you are building.

- Every action gets a visible response: loading, empty, error and success for anything that fetches or saves.
- Use semantic HTML: `button`, `a`, `label`, `input`, `nav`.
- Button text names the result: "Save changes", not "Submit". Don't repeat what the heading already says.
- A headline must be true when read alone, because many people read nothing else. Beside an unread mail, say "No mail selected", not "Nothing to read".
- Icons without a label need a tooltip and an accessible name. Keep one icon family per area.

In a working app, also:

- **Undo takes back its own action only**, not whatever was typed since.
- **"Saved" appears after it is saved**, and stays away when nothing was.
- Unticking returns the item to the state it had before.
- A new item is visible after it is added, even if the current filter would hide it.
- An empty draft is thrown away when the user backs out.
- Focus stays put when the screen updates, and returns to the button that opened a panel when it closes.

## 6. Don't manipulate

Leave these out, and say so if asked for one:

- Progress that claims work nobody did. Counting a step the user really finished is fine.
- Invented scarcity, countdowns or activity, and loading messages about work that isn't happening.
- Dismiss buttons that shame ("No, I like losing money"), or a harder path to decline than to accept.
- Hiding a result the user has already earned until they sign up. Show something useful, then offer to save it.
- Pre-ticked consent, marketing or paid extras. Smart defaults are for the user's benefit.

## 7. Look, measure, then finish

**Open what you made and look at it.** The audit uses the Chrome, Edge, Brave or Chromium already on the computer, saves a picture and measures contrast, target sizes, labels, focus, text sizes, and anything covered or cut off. It needs no install:

```bash
python3 <skill folder>/scripts/audit.py page.html                       # phone
python3 <skill folder>/scripts/audit.py page.html --width 1280 --dark   # desktop, dark
python3 <skill folder>/scripts/audit.py page.html --click "#add"        # a screen that opens on a click
python3 <skill folder>/scripts/audit.py URL --do "type #name Dóri" --do "click #next" --do "wait .inbox"
python3 <skill folder>/scripts/audit.py page.html --long                # words 40% longer, as in Hungarian
python3 <skill folder>/scripts/audit.py page.html --click "#add" --halfway   # freeze what moves, then try reduced motion
python3 <skill folder>/scripts/audit.py page.html --fits ".step"        # how many are visible without scrolling
python3 <skill folder>/scripts/sheet.py shots/*.png                     # every screen in one picture
```

1. Run it on every screen and state you built, not only the first one. Use `--long` on screens with buttons or tabs, and `--halfway` on each animation that matters. Type test accounts only, never a real password.
2. **Open each picture it saves and look.** Is the main thing the first thing you see? Is anything cut off, crowded or empty? With three screens or more, put them on one sheet.
3. Fix, then run it again. Say "fixed" or "all 15 fit" only with the new result in front of you.

Zero problems is not a pass if it says NOT MEASURED or that a font did not load. If you checked an alarm and it is false, copy its line to `ux-audit-ok.txt` with ` -- ` and the reason. If no browser is found, paste `scripts/audit.js` into a browser console. With neither, say that you did not look or measure.

The audit can't judge meaning, so check these yourself:

- **Do they agree?** Counts, names and statuses match everywhere. "All caught up" beside "Unread 2" is a bug, and so is a 45-minute event drawn three hours tall.
- **Where am I?** The current tab, open item and active filter are marked, including in list-and-detail layouts.
- **What if?** Try a long name, zero items, 1,000 items, a failed request and a 360px screen.
- **One icon, one meaning.**

### Then walk through the whole app

Screens that each pass can still add up to a mess. Do this before you finish, and after every few additions:

1. **Nothing lost.** When you replace something, list what people could do before. Each item is in the new version, or you told the user it is gone.
2. **Everything belongs.** Say why each area is on this screen at this moment. No reason: remove it.
3. **Nothing has piled up.** Look again at any page you added to more than twice. If it holds more than about five topics, regroup it instead of adding another box.
4. **Getting there makes sense.** Open each page from its own button. Is it clear where you came from and how to get back?

In a project that lasts longer than one sitting, keep `DESIGN-NOTES.md`: one line per mistake, with what was wrong, what fixed it and where. Read it before the next change.

Then tell the user what you decided, what you measured and what you couldn't check. Don't call anything accessible beyond what was tested.

## Reviewing an existing screen

List findings first. Don't rewrite until asked. For each one give the place, the evidence (a measured number if there is one), what it costs the user, and the fix. Rank them:

1. Blocks the task, loses data, or misleads
2. Unusable for some people: contrast, focus, labels, target size
3. Wrong emphasis or order for the main question
4. Missing states or inconsistent parts
5. Polish

If something is fine, say so briefly. Don't invent problems. From a screenshot, say that contrast and focus are estimates. Finish by offering to fix the top items.
