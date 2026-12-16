# ux-design-principles

A skill for Claude that helps it design, build and review product UI: app screens, dashboards, forms, settings, onboarding, navigation and the states nobody draws.

AI-made screens often look tidy but generic, because nothing was decided and nothing was measured. This skill adds three things:

1. **Ask and decide first.** Up to three questions that would change the design, then who is using it, what it must answer, the one idea behind it, and what to cut.
2. **Learn from examples.** 48 screens, as HTML and photos. A person sorted all but one of them into good and bad without being told which were expected to win. Seven newer screens are waiting to be judged.
3. **Look and measure after.** Scripts photograph the page and check contrast, tap sizes, labels, focus, and covered or cut-off content, so Claude doesn't have to estimate them. Then it walks through the whole app, because screens that each pass can still add up to a mess.

| Good | Bad |
|---|---|
| ![One huge number on yellow](ux-design-principles/examples/good/run.jpg) | ![A map and three equal numbers](ux-design-principles/examples/bad/run.jpg) |

Both show the same run. The second was called "boring".

## Install

**Claude Code**

```bash
git clone https://github.com/synork/ux-design-principles.git
mkdir -p ~/.claude/skills
cp -r ux-design-principles/ux-design-principles ~/.claude/skills/
```

To use it in one project only, copy the folder to `.claude/skills/` inside that project.

**Claude app**

Download [`ux-design-principles.skill`](ux-design-principles.skill) and upload it as a skill, if your plan and organization allow custom skills. It holds the same files as the `ux-design-principles` folder.

## Use

Ask for UI in your own words. The skill is written to load by itself for requests like:

- "Build a dashboard for tracking bugs across my services"
- "This modal feels cluttered, clean it up"
- "Review this settings page, don't rewrite it yet"

It is not meant for logic-only code changes, backend work, marketing pages, slides or print.

Your request comes first, then your design system or brand, then the skill's defaults. If a brand color fails contrast, Claude uses it anyway and tells you the measured ratio.

## The scripts

You can also run these yourself, from the inner `ux-design-principles` folder.

**Make a palette.** Builds light and dark colors as CSS variables and checks every pair. It needs only Python 3.

```bash
python3 scripts/palette.py --hue 160
python3 scripts/palette.py --brand "#e11d48"
python3 scripts/palette.py --check "#78716c" "#f5f5f4"
```

```
#78716c on #f5f5f4: 4.40  text FAIL (4.5)  control or focus pass (3.0)
```

**Check a page.** Opens an HTML file or URL in the Chrome, Edge, Brave or Chromium you already have, saves a picture and lists what it finds. Nothing to install.

```bash
python3 scripts/audit.py page.html --width 390
python3 scripts/audit.py page.html --width 1280 --dark
python3 scripts/audit.py page.html --click "#add"      # look at what opens
python3 scripts/audit.py page.html --fits ".step"      # 9 of 15 ".step" are fully visible without scrolling
python3 scripts/audit.py page.html --long              # words 40% longer, as in Hungarian or German
python3 scripts/audit.py page.html --click "#add" --halfway   # freeze the animation halfway, then try reduced motion
python3 scripts/audit.py URL --do "type #name Dóri" --do "click #next" --do "wait .inbox"   # several steps
```

```
[contrast] p.hint "Grey hint": #949494 on #ffffff is 3.03, needs 4.5
[name] input "Email address": only a placeholder, no label
[covered] div.row "More 11": hidden behind div.fab "Compose" even when scrolled to the end
[target] button.step "Step 15" and 14 more: 358x40, needs 44x44 on touch
```

It looks inside web components and same-site frames, and says so when something could not be measured or a font did not load. To dismiss a false alarm you checked, copy its line into `ux-audit-ok.txt` in the folder you run it from, with ` -- ` and the reason.

No such browser? Paste `scripts/audit.js` into the browser console on the page.

**See every screen at once.** Puts many pictures into one, so the odd one stands out.

```bash
python3 scripts/sheet.py shots/*.png --out all.png
```

The audit finds only what can be measured. It can't judge wording, hierarchy or whether two screens agree, and a clean result doesn't prove a page is accessible.

## The examples

`examples/good` and `examples/bad` hold 29 and 19 screens, and `references/examples.md` says what to learn from each. Claude is told to borrow the decision, never the look.

`examples/new` holds 7 more, for the kinds of screen where every earlier version was rejected: heating, backups, a search with no results, weather, a budget, a week calendar and a server overview. Claude made them, they pass the audit, and nobody has judged them yet.

They are one person's taste, and explaining it is hard: when we guessed the last 18 picks in advance, we got 9 right. The photos are more reliable than our explanations. To make the skill yours, move files between the two folders, add your own, and edit `references/examples.md` to match.

## What's inside

| File | What it holds |
|---|---|
| `SKILL.md` | The process and core rules |
| `references/tokens.md` | Every number: contrast, color, type, spacing, targets, timing |
| `references/interaction.md` | States, saving and loading, menus, keyboard, motion |
| `references/patterns.md` | Advice by screen type, from forms to payments |
| `references/examples.md`, `examples/` | 48 sorted screens, 7 not judged yet, and what to learn from them |
| `references/sources.md` | Where the rules come from, and what was left out |
| `scripts/` | The palette generator, the page audit and the picture sheet |
| `evals/` | 9 test cases and 20 trigger prompts |

## Test it

With a recent version of Claude Code, run this from the inner `ux-design-principles` folder:

```bash
claude plugin eval . --allow-tools Write,Edit,Bash --scaffold
```

It runs each case with and without the skill and reports the difference. These are real model runs on your own account.

**Status:** the scripts have been tested on Linux with Chrome, and not yet on macOS or Windows. The test cases have not been run yet, so there is no measured proof so far that the skill improves Claude's output.

## Sources

The rules are distilled from 31 design videos by uxpeak, Kole Jain, Enrico Tartarotti, Sajid, Tim Gabe, Joseph Todaro, Saptarshi Prakash and Jesse Showalter, combined with WCAG 2.2 and testing. This project is not affiliated with or endorsed by any of them.

Some popular advice was left out on purpose, including fake progress, countdown pressure and buttons that shame people for saying no. `references/sources.md` explains why.
