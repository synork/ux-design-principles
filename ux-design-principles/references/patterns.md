# Patterns

Read the section you need.

## Forms
- Ask only for what this step needs. Prefill what you know or can safely guess, and make it easy to change.
- Choose the input by use, not data type. Set once and roughly: slider, wheel, stepper. Frequent or exact: a text field. Few known answers: options to tap, plus "Other".
- The main value gets the space. In a transfer, the amount is large and the currency sits beside it.
- The size of a box tells people how much to write. Use a small one for a comment and a tall one for a description.
- A visible label on every field, with hints and errors next to it. Say how to fix the error, and keep what they typed. Accept loose formats, such as spaces in a card number, and tidy them yourself.
- Where Enter could send or add a line, decide by message length and say which it does.

## Onboarding
- Reach the first useful result quickly, and ask for an account when there is something to save.
- Let people make something of their own early.
- Point at one next action. Reveal features as they become relevant, not in a six-point tour.
- Always offer skip, back and "I already have an account". Branch on real differences, such as solo or team.
- A step counter may include creating the account if they just did it.

## Search
- Before typing: recent searches, then popular or suggested ones. Never a blank page.
- While typing: results or completions, tolerant of typos.
- No results: repeat the query, suggest a fix, and offer a way to widen or clear filters.
- Make the scope clear by position. Global search sits with global navigation; a filter sits with the list it filters.

## Dashboards
- Start from the decision the reader makes. The answer goes top left.
- Each number needs a label, a unit, and something to compare with. Merge or cut metrics that repeat each other.
- Plain charts: an axis or direct labels, flat bar ends, no smoothing that invents data. One bar per day means seven bars for a week.
- Keep bars, logos and greetings small. The content is the interface.
- When empty, show what will appear and how to start.

## Tables
- Numbers right-aligned with tabular digits, text left-aligned, headers aligned with their column.
- Chips for fixed sets such as status. Dim inactive rows. Truncate long text, with a way to see all of it.
- Row actions appear on hover and focus, with a visible menu on touch.
- Plan sorting, filters, selection with bulk actions, and a sticky header.

## Lists and detail
- The row's most useful fact is the strongest. Metadata is quiet and on one edge.
- Group by what people look for: date, status, person.
- With list and detail side by side, mark the open row. On a phone, going back returns to the same scroll position.
- Unread, selected and starred are different states and need different marks.

## Navigation
- Phone bottom bar: 3 to 5 destinations people use most, each with a short one-line label. Not help, legal or log out.
- Mark the current one with two changes. Keep the others readable rather than faded.
- Stay above the home indicator, using `env(safe-area-inset-bottom)`. Separate the bar with a thin line or a surface change.
- Badges only for things that need the person.
- With a floating button, add bottom padding to the list of at least the button's height plus its offset.

## Settings
- People come for one setting. Group, name things plainly, and add search when the list is long.
- Show current values, and make the ones that differ from the default easy to spot.
- Use one saving model per page: either instant with confirmation, or one Save button. Don't mix them.

## Messaging and mail
- Decide whether it is a chat or a document. Enter-to-send with a small box gives short messages; a tall box with visible formatting gives formal ones.
- Presence and read receipts change how people feel about each other. Make them reciprocal and easy to turn off.
- The composer must match its text: attachments, recipients and sender are visible before sending. Offer undo after.

## Payments and transfers
- Show who, from which account, how much, all fees, and the balance afterwards, before confirming.
- Recent recipients come first, with a face or initials and something to verify them by.
- State the total price. Don't show only the monthly slice.

## Tracking and waiting
- Lead with the answer: "Arrives today, 14:00 to 16:00".
- Show stages as a timeline with the current one marked, and a way to reach a person.

## Empty, error and permission
- Empty: what goes here, why it's empty, one action. Four cases need four different headlines: first use, all done, no matches, and nothing selected. In a list-and-detail layout, the empty detail pane is "nothing selected", so don't word it as if the list were empty.
- Error: what happened, whether their work is safe, what to do next.
- Ask for a permission when the feature needs it, after saying why.

## Notifications
- Specific and true: who, what, and what it means. Send when the person can act on it.
- Let people choose by type, and stop sending what they ignore.

## AI features
- Chat suits open-ended or many-step requests. Buttons suit choosing, comparing and adjusting. Often the best answer is a request box that returns real controls.
- Suggest two or three starting points, so people know what it can do.
- Show what changed and let them undo it. Confirm before spending, sending or deleting.

## People at different stages
- A new user needs one next step, a returning user needs where they left off, and an expert needs speed and detail. Keep the simple path simple and let depth be found.
- Don't design for the average user. Name two real ones.
