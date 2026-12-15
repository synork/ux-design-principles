---
name: ux-design-principles
description: "Use when building or improving product UI: forms, onboarding flows, dashboards, navigation, modals, settings, empty states, or reviewing existing interfaces for hierarchy, spacing, defaults, contrast, and focus. Does not replace an existing design system. Does not cover marketing landing pages or pure logic changes."
---

# UX Design Principles

An existing design system, design tokens, or component library takes precedence over the defaults below. So do brand colors, but still check their contrast. If a supplied color fails the contrast rules in tokens.md, use it and note the failure, with the measured ratio, so the user can decide.

If the user supplies no brand or style, do not fall back on stock Tailwind blue-on-gray or the example values in tokens.md. Pick a hue that fits the product context, tint the neutrals slightly toward it, and verify every text/background pair against the contrast rules in tokens.md.

## Priority Order

1. User goal and primary action for this screen
2. Hierarchy, alignment, and spacing
3. Defaults, progressive disclosure, and input shape
4. States and feedback
5. Color and decoration last

## Concrete Defaults

Read `references/tokens.md` for the numbers behind these rules (spacing, type, targets, radius, shadow, contrast). They are kept only there.

**Spacing** — keep related items tight, separate groups generously, and use only values from the spacing scale.  
**Type** — use the type scale, with the small size for secondary text only. Stay within its limits on sizes and weights.  
**Color** — one primary accent. Semantic darker fills accept white text; light badges use pale tint + dark semantic text. Dark-mode text uses the lighter verified values.  
**States** — interactive controls need hover, visible focus, active, and disabled. Add loading and error only where the action can fail or take time.  
**Radius & elevation** — cards are rounder than buttons and inputs. Subtle card shadows; stronger only for overlays.  
**Interaction** — Touch targets meet the minimum size in tokens.md. One primary action; secondary as text or ghost. Progress for multi-step flows never starts at 0% after the user has acted. Optimistic UI for reversible low-stakes actions. Mobile prefers large targets and scroll; desktop can be denser. Dark mode surfaces lighten with elevation.

## Forms, Settings & Empty States

- Prefer smart defaults and progressive disclosure over blank fields.  
- Small or single-line inputs encourage short replies; large boxes with visible formatting encourage longer writing.  
- Labels are required; do not rely on placeholders alone. Show error messages next to the field, not only a red border.  
- Empty states: explain what is missing, offer one clear next action, and keep the tone conversational.  
- Show value or ownership before hard gates when possible.

## Navigation & Density

- Bottom nav: 3–5 destinations max. Only core, high-frequency sections. Respect safe areas.  
- Dashboards: most important data higher and left. Charts need labels and context.  
- Dense lists: differentiate with avatars, status, grouping, or alignment.

## Review Procedure

When asked to review existing UI, do not rewrite it first. List ranked findings:

1. Contrast failures in text, focus indicators, and control borders (decorative borders are exempt)
2. Missing or invisible focus states
3. Hierarchy or spacing problems that hurt the primary action
4. Missing labels, error messages, or empty-state guidance
5. Other craft issues

Then offer to fix the highest-priority items.

## Anti-Patterns

- Equal visual weight on every control.  
- Too many font sizes or weights.  
- Competing accent colors (especially brand color close to danger red).  
- Decorative charts without labels.  
- Overloaded bottom navigation.  
- Blank search with no suggestions.  
- Pure black/white everywhere or simple inverted dark mode.  
- Starting multi-step progress at 0% after the user has already acted.  
- Missing visible focus or failing contrast.  
- Imposing example or stock blue values when the user has supplied brand colors, or when no brand was given.

## Minimal Example (illustrative — prefer CSS variables)

```jsx
// --on-accent must pass text contrast on --accent and --accent-hover.
// Hover uses a darker fill. Focus uses outline (survives high-contrast mode).
<button
  type="button"
  className="h-11 px-4 rounded-lg text-base font-medium text-[var(--on-accent)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
>
  Continue
</button>

<button
  type="button"
  className="h-11 px-4 rounded-lg text-base text-[var(--text-muted)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-muted)]"
>
  Skip for now
</button>
```

## References

- `references/principles.md` — psychology and product examples (context only)  
- `references/tokens.md` — single source for spacing, type, targets, radius, shadow, and contrast numbers. Not a palette to copy.
