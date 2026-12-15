# Examples

Screens in `examples/good` and `examples/bad`, each as a photo (`.jpg`) and the HTML behind it. One person sorted 74 unlabelled screens without being told which were expected to win. 28 were called good, all of them are here. Of the 45 called bad, 19 are here: the ones that teach something next to a good one, plus the typical generated look.

**How far to trust this.** It is one person's taste, and they said themselves that they can be wrong. It outranks your own first idea, and it ranks below the user's request, their brand, and anything measured. The marks are theirs. Where they gave a reason it is in quotes. Every other explanation is our reading, and **our reading is weak**: after 56 screens we wrote down a guess for each of the next 18, and 9 were right, no better than a coin. So trust the photos more than the explanations.

## How to use them

1. Open two or three photos: the closest kind of screen, and one of a different kind. For a pair, open both.
2. Say in one line which **decision** you are taking, such as "one number carries the screen".
3. Close them and design for your own product. Don't reuse the colours, the layout, the names or the sentences. If someone could place your screen beside the example and see a copy, start again.
4. Open the HTML only to see how something was built. These are pictures of screens: some icons and rows are not real controls, so don't copy the markup into a working app.

## Pairs: same app, same content, opposite result

| App | Good | Bad | The difference |
|---|---|---|---|
| After a run | `run` | `run`, "boring" | One huge number on a full colour, against a map and three equal numbers |
| Support team | `support` | `support`, "boring, confusing" | How many wait, how unusual that is and one button, against four grey columns of cards |
| Catching a bus | `transit` | `transit` | "Leave home in 6 min", against a list of departures you work out yourself |
| Errors | `errors` | `errors` | The broken service is the only lit one and its cause is open, against six equal rows |
| Music | `music` | `music` | The cover and its colour fill the screen, against a white track list |
| Parcel | `parcel` | `parcel` | The time is the headline, against a map and a log of past events |
| Sending money | `transfer` | `transfer` | The amount, the person and the balance afterwards, against a gradient card and empty fields |
| Invoices | `invoices` | `invoices` | Grouped by what to chase, with totals, against equal rows with coloured pills |
| Something to watch | `films` | `films` | One film fills the window and continues where you stopped, against a tidy grid |
| Notes | `notes` | `notes` | A familiar page with a cover picture, against a big "7 notes" on yellow |
| Flight map | `flights` | `flights` | A dark map with one plane lit and its answer on top, against a pale map beside a table |
| Discord bot | `bot` | `bot` | Editing with a live preview of the real message, against a big number and six switches |
| Files | `files` | `files` | Thumbnails and a preview, against coloured blocks showing disk space |
| Alarm | `alarm` | `alarm` | Two targets you can hit half asleep, against weather, a sleep score and equal buttons |

A departures board or a track list is not wrong in itself. Each lost to another version of the same thing.

**What splits the desktop screens best so far**, seen afterwards and not yet tested:

- **Something real to look at.** Of 12 desktop and tablet screens built around pictures, maps or covers, 8 were good. Of the 31 without, 6 were.
- **A phone screen blown up doesn't work.** One giant number or sentence on a colour won on phones (`run`, `transit`, `parcel`). On a computer the same idea lost for mail, calendar, files, notes, the bot and the server, and won once (`support`).

## A hard one that worked: mail

`good/mail` was made later, by Claude Code with this skill and a real brief, after both of our own mail screens had been rejected (`bad/mail` is one of them). The same person saw it knowing what it was, and called it great. `mail.html` is clickable: open a mail, reply, use the menus. `mail-phone.jpg` shows it on a phone.

- **One idea carries it:** the window takes the colour of the person whose mail is open, and their row in the list flows into it. The colour says who you are reading, so it isn't decoration.
- **The layout is the familiar one.** Folders, list, mail. Only the idea is new.
- While replying, the list shrinks to faces, so the mail and the answer sit side by side.
- The sent mail that fails says so and keeps the text.

The colour-per-person idea belongs to this app. Find the one that belongs to yours.

## Good, both versions

| Kind | Files | Why they probably work |
|---|---|---|
| Tickets | `tickets-1`, `tickets-2` ("clear at once" for 2) | What, when, where and the full price before the button |
| Chat | `chat-1`, `chat-2` | The familiar layout, done cleanly, with messages real people would send |
| Language lesson | `language-1`, `language-2` | One question per screen, large answers |
| Photos | `photos-1`, `photos-2` | The pictures are the interface, the rest stays out of the way |
| Shop | `shop-1`, `shop-2` | The product is large, the price and delivery are plain |
| Music on a computer | `music-desktop-1`, `music-desktop-2` | Covers everywhere, and the playing song always in reach |
| Clinic day | `clinic-1`, `clinic-2` | The whole day visible at once. Colour by person, or grey with only the waiting patient lit |

## Bad, the typical generated look

| File | What to notice |
|---|---|
| `dashboard` | Greeting, four equal numbers, a smooth chart and a ring that answer no question |
| `tickets` | Invented urgency, pre-ticked extras, fees hidden until later |
| `onboarding` | Three promises with emoji, and nothing to do |
| `player` | Purple glow, gradient cover, tiny capital labels |

Of the 12 screens made in this style, 11 were rejected.

## Not solved yet

Every version of these was rejected, so there is no good example. Take extra care, ask the user what they like, and don't treat your first idea as safe: **heating controls** (4 tries), **server backups** (4), **a search with no results** (4), **today's weather** (2), **a monthly budget** (2), **a week calendar** (2), **a server overview** (2). Most are working tools without pictures. A large number on a full colour was tried for heating and weather and lost, so that alone is not the answer.
