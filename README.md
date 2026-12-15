# ux-design-principles

A skill for Claude that helps it design, build and review product UI: app screens, dashboards, forms, settings, onboarding, navigation and the states nobody draws.

AI-made screens often look tidy but generic, because nothing was decided and nothing was measured. This skill does both:

1. **Decide first.** Who is using the screen and where, what question it answers, the one idea behind it, and what to cut.
2. **Measure after.** Scripts check contrast, tap sizes, labels, focus and covered content, so Claude doesn't have to estimate them.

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

**Check a page.** Opens an HTML file or URL in a browser and lists what it finds.

```bash
pip install playwright && playwright install chromium
python3 scripts/audit.py page.html --width 390
python3 scripts/audit.py page.html --width 1280 --dark
```

```
[contrast] p.hint "Grey hint": #949494 on #ffffff is 3.03, needs 4.5
[name] input "Email address": only a placeholder, no label
[covered] div.row "More 11": hidden behind div.fab "Compose" even when scrolled to the end
```

No Playwright? Paste `scripts/audit.js` into the browser console on the page.

The audit finds only what can be measured. It can't judge wording, hierarchy or whether two screens agree, and a clean result doesn't prove a page is accessible.

## What's inside

| File | What it holds |
|---|---|
| `SKILL.md` | The process and core rules |
| `references/tokens.md` | Every number: contrast, color, type, spacing, targets, timing |
| `references/interaction.md` | States, saving and loading, menus, keyboard, motion |
| `references/patterns.md` | Advice by screen type, from forms to payments |
| `references/sources.md` | Where the rules come from, and what was left out |
| `scripts/` | The palette generator and the page audit |
| `evals/` | 7 test cases and 20 trigger prompts |

## Test it

With a recent version of Claude Code, run this from the inner `ux-design-principles` folder:

```bash
claude plugin eval . --allow-tools Write,Edit,Bash --scaffold
```

It runs each case with and without the skill and reports the difference. These are real model runs on your own account.

**Status:** the scripts have been tested. The test cases have not been run yet, so there is no measured proof so far that the skill improves Claude's output.

## Sources

The rules are distilled from 31 design videos by uxpeak, Kole Jain, Enrico Tartarotti, Sajid, Tim Gabe, Joseph Todaro, Saptarshi Prakash and Jesse Showalter, combined with WCAG 2.2 and testing. This project is not affiliated with or endorsed by any of them.

Some popular advice was left out on purpose, including fake progress, countdown pressure and buttons that shame people for saying no. `references/sources.md` explains why.
