# Where the rules come from

For maintainers. Not needed while designing. The rules are distilled from 31 design videos (numbers below), one real test of an earlier version, and WCAG 2.2.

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
- Contrast minimums, semantic controls, outline focus, reduced motion and target sizes: WCAG 2.2 and common platform guidance.
