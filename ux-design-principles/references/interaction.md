# Interaction

## States

| Part | Needs |
|---|---|
| Button | rest, hover, focus-visible, pressed, disabled; busy if it waits |
| Input | rest, focus, filled, error with a message, disabled |
| Row, tab, nav item | rest, hover, focus-visible, selected |
| Anything loaded | loading, empty, error with retry, partial, full |

- Change at least two things for "selected", such as icon fill and text weight.
- Hover doesn't exist on touch, so design the pressed state.
- Prefer an enabled button that explains what is missing over a disabled one with no reason.

```html
<button type="button" class="btn">Save changes</button>
<style>
.btn { min-height: 44px; padding: 0 16px; border: 0; border-radius: 8px;
       font: inherit; font-size: 16px; font-weight: 600;
       color: var(--on-accent); background: var(--accent); cursor: pointer; }
.btn:hover { background: var(--accent-hover); }
.btn:active { transform: translateY(1px); }
.btn:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
.btn[aria-busy="true"] { pointer-events: none; }
.btn:disabled { background: var(--line); color: var(--text-muted); cursor: not-allowed; }
</style>
```

Use `outline` for focus, not only `box-shadow`: high-contrast mode removes shadows. Give every `button` a `type`, because the default inside a form is submit.

## Waiting and saving

- **Frequent, small, reversible** (like, tick, reorder, edit): show the result at once and save in the background. If saving fails, keep the user's work, say so, and offer retry.
- **Important or hard to undo** (pay, send, submit): show that it is in progress, then a clear confirmation that stays. An instant flash looks like an error, so let the success message persist rather than slowing the work down.
- Prefer undo to "Are you sure?". Keep confirmation for what can't be undone, and name the thing in the button: "Delete 12 photos".
- Start work early when intent is clear, such as uploading while the user writes the caption.
- Progress must be real. Estimate from a recent window of speed, and don't promise a time you can't keep.
- Stream long generated text as it arrives. Tell the user when a generated answer is uncertain, and give them a way to correct it.

## Menus, pickers and popovers

- Opening a picker with a filter puts the cursor in the filter. Arrow keys move, Enter selects, Escape closes the top layer and returns focus to the trigger.
- Keep the highlighted item in view, with a little padding, when scrolling by keyboard.
- Group chosen items at the top when the menu opens. Don't move an item while the user is toggling it.
- Let the pointer travel diagonally into a submenu without closing it.
- Animate from the trigger.
- The first tooltip waits about half a second, the next ones appear at once. Show it on focus too. Never put essential information only in a tooltip.

## Motion

- Motion explains something: where an item went, what changed, that a tap landed. If it explains nothing, leave it out. When everything moves, nothing stands out.
- Delight fits finishing something or an empty inbox, not a task done forty times a day.
- Honour `prefers-reduced-motion`.

## Touch and pointer

- On phones, scrolling and swiping come first. Use swipe for shortcuts, and always give a visible way to do the same thing.
- On desktop, pointing and typing come first: hover help, shortcuts, denser rows. Don't stretch a phone layout to fill a monitor.
- Put frequent phone actions within reach of a thumb.
- Forgive imprecision: clicking the label or just beside a checkbox should tick it.
