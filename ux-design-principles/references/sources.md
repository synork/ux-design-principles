# Where the rules come from

For maintainers. Not needed while designing. The rules are distilled from 31 design videos (numbers below), real builds with earlier versions, one person's sorting of 74 screens, and WCAG 2.2.

| Part of the skill | Videos |
|---|---|
| Decide first: moment, question, idea, opinion, cut | 3, 8, 14, 19, 29 |
| Structure: edges, grouping, data chooses the form, show or hide by frequency | 2, 14, 25, 26, 28 |
| Emphasis and accent use | 14, 15, 17, 18, 23, 24 |
| Colour layers, dark mode steps, chart hues | 2, 17, 24 |
| Type and spacing | 2, 15, 18, 20 |
| States, feedback, menus, tooltips, keyboard | 2, 3, 4, 25, 26 |
| Waiting, optimistic saving, progress | 3, 9 |
| Touch and pointer differences | 5, 10, 30 |
| Forms, onboarding, search, payments, tracking | 1, 13, 19, 20, 25, 31 |
| Bottom navigation | 30 |
| Messaging and notifications | 4, 6, 7 |
| AI features | 8, 22, 27, 29 |
| Keeping the core simple, users at different stages | 4, 5, 12, 31 |

Videos 11, 16, 21 and 22 gave little to act on: company stories, marketing pages, a list of laws, career advice.

## Where the videos disagree

- **60/30/10 colour split** (17, 18) against "it misleads in product UI" (24). Took 24: mostly neutral, accent for action.
- **Up to six font sizes** (2) against four (18) or fewer (15). Took four for apps.
- **Invert lightness for dark mode** (15) against "dark mode is its own palette" (17, 24). Took the second.
- **Darker hover** (24) against lighter hover (17). The generator moves the fill away from its text colour, so contrast never drops.
- **Hide secondary actions until hover** (26) against clear signs of what can be done (2). Kept hover for speed, and required keyboard and touch access.

## Advice left out on purpose

- Loss threats with countdowns, guilt-trip dismiss buttons, progress nobody earned (1), and invented scarcity (13).
- Loading messages about work that isn't happening, and slowing things down to seem smarter (9).
- Navigation labels of 10px and fading inactive items with opacity (30). Both risk unreadable text.
- "Seven plus or minus two" as a limit on menu items (21). It describes memory, and menus stay visible.
- Study figures and percentages quoted in the videos. They were not checked, so the skill doesn't repeat them.

## Added from testing and standards

- The "do the screens agree", "is it covered" and "where am I" checks: an earlier version produced a mail app that failed all three.
- Asking first, showing the whole main thing, changing the control instead of shrinking it, looking at the page before claiming a fix, and the rules for honest demos: three more real builds (a notes app, a clickable version of it, and a light controller with and without the skill). In those, Claude skipped the reference files, never opened its own page, and wrongly said that all 15 steps fitted.
- "Plain is not the goal", matching the form to the visit, and the list of generated-looking signs: 74 screens sorted by one person, see `examples.md`. The marks are theirs and the reasons are mostly ours, so treat these as the least certain rules here. After the first 24 screens we guessed that loud ones were rejected for being loud. The next 32 proved that wrong: two of the loudest were picked as good. Then we guessed all of the last 18 in advance and got 9 right, so the claim that one big answer on a colour wins was cut back to phones. The mail example came from using the skill on a real project and was not sorted blind.
- The whole-app walk, longer words, halfway pictures of animations, design notes, flows of several steps, the sheet and the list of dismissed alarms: asked for by Claude Code after building a real mail app with this skill. Nearly everything the user had to correct there was between screens: a settings page that grew box by box, a list with no reason to be there, and a way to manage people that had disappeared.
- Type in the good examples: 24 of 29 used a third font weight and 5 used six sizes. They were brought to two weights and four sizes plus a large figure after they were sorted. Side by side, the layouts and what stands out did not change, but the person sorted the earlier versions.
- "A font did not load" in the audit: measuring `good/alarm` without its font reported sideways scrolling that does not exist.
- Contrast minimums, semantic controls, outline focus, reduced motion and target sizes: WCAG 2.2 and common platform guidance.
