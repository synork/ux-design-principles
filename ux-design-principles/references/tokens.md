# Numbers

The only place this skill keeps its numbers. A user's design system replaces all of them except the contrast minimums.

## Contrast (WCAG 2.2 AA)

- Text: 4.5:1. Large text (24px, or 18.66px bold): 3:1.
- Control borders that mark an input, focus rings, and icons that carry meaning: 3:1.
- Exempt: decorative lines and disabled controls.
- Measure hover and selected states too. Don't fade a filled button with opacity: that lowers the contrast of its text.

## Colour

Generate it with `scripts/palette.py`. What the roles are for:

| Token | Use |
|---|---|
| `bg`, `surface` | Page, and the panels on it |
| `sunken` (light), `raised` (dark) | Sidebar or inset; menus and popovers |
| `line` | Decorative dividers and card edges only |
| `control-line` | Borders of inputs, checkboxes, unselected chips |
| `text`, `text-muted` | Content; secondary details |
| `accent`, `accent-hover`, `on-accent` | Filled primary button and its text |
| `accent-text`, `focus` | Links, selected icons, focus ring |
| `success/warning/danger-text` with `-tint` | Status text, and badges as text on tint |
| `danger-fill`, `on-danger` | The final destructive button |

`accent` is a fill and `accent-text` is for text. A bright brand yellow works as a fill with dark text and fails as a link.

**A full-colour screen** uses `accent` as the ground and `on-accent` for all text on it. Keep secondary text the same colour rather than fading it, and check any second colour with `palette.py --check`.

**Without a shell**, build it in OKLCH from one hue H:

| Role | Light: L, C | Dark: L, C |
|---|---|---|
| bg | .975, .006 | .170, .008 |
| surface | .995, .002 | .215, .010 |
| sunken / raised | .955, .008 | .265, .012 |
| line | .905, .010 | .350, .014 |
| control-line | .600, .018 | .620, .016 |
| text | .240, .015 | .950, .006 |
| text-muted | .480, .018 | .760, .012 |
| accent | .50, .13, white text | .78, .13, near-black text |
| accent-text, focus | .47, .12 | .80, .12 |

These lightness values passed at all 360 hues. Dark surfaces get lighter as they come forward and need bigger steps than light ones. Dark mode is its own palette, not the light one inverted.

**Charts:** keep lightness and chroma fixed and step the hue by 25 to 30. Equal lightness is hard to tell apart for colour-blind people, so label the series directly.

## Type

- One family is enough for product UI. Two weights: 400, plus 500 or 600. Use 600 if the font may lack 500, as system fonts can: browsers then show 400 and the emphasis disappears.
- At most four sizes in an app: **14** secondary, **16** body, **20** section, **24** title. Dense desktop tools may use 12 / 13 / 14 / 20. One large figure may go bigger when it is the answer to the screen's question.
- Never below 12px. Text inputs on touch screens: at least 16px, or iOS zooms the page on focus.
- Line-height 1.4 to 1.5 for body, 1.1 to 1.25 for titles. Tighten letter-spacing on text of 24px and up by about 0.02em.
- Numbers that line up or change: `font-variant-numeric: tabular-nums`.
- Reading text: 45 to 75 characters per line.

## Spacing and shape

- Scale: 4, 8, 12, 16, 24, 32, 48.
- Title to its subtitle 4 to 8. Items in a group 8 to 12. Between groups 24 to 32. Screen edges 16 on phones, 24 and up on desktop.
- Button side padding is about twice the top and bottom padding.
- Radius: controls 8, cards 12, the same everywhere. An inner corner is the outer radius minus the padding.
- Shadow: cards none or `0 1px 2px rgb(0 0 0 / .05)`; menus and dialogs `0 8px 24px rgb(0 0 0 / .12)`. In dark mode use a lighter surface instead. If you notice the shadow first, it is too strong.
- Icons match the text's line-height: usually 20 or 24, one stroke width.

## Targets

- Touch: 44×44 CSS px, including chips, text links that act as buttons, toggles and the small × on a tag. The drawn part can be smaller if padding makes up the rest.
- Mouse-only dense tools: 32 high is fine, never under 24×24.
- Leave 8 between neighbouring targets.

## Time

| Wait | Show |
|---|---|
| under 100ms | Nothing extra |
| 100ms to 1s | Pressed or busy state on the control |
| 1 to 10s | Skeleton or spinner, with words about what is happening |
| over 10s | Real progress, and a way to cancel or leave |

Toasts stay at least 5s, longer with an action. Transitions 120 to 250ms.
