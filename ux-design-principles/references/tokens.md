# Tokens

These are **not default colors to apply**. They are verified values that meet contrast when you need a starting point.

If the user supplies a design system, use it exclusively.  
If the user supplies no brand, do not copy these neutrals or the example accent. Pick a hue from the product context, tint neutrals toward it, and verify every pair against the contrast rules below.

## Spacing (4px base)
4, 8, 12, 16, 24, 32, 48  
Related items: 8–12. Groups: 24–32. Screen edges: 16–24.

## Type Scale
- Small / secondary: 14px / 400 / muted
- Body: 16px / 400
- Medium: 20px / 500
- Large: 24px / 500

Maximum four sizes. Prefer weights 400 and 500. If the font has no 500, use 600 for headings so contrast is preserved.

## Touch Targets
- Minimum: 44×44px

## Light Mode (verified examples only — do not impose)
- bg: #fafafa
- surface: #ffffff
- text: #111111
- text-muted: #6b7280
- control-border: #8a8a8a (3:1 against bg and surface)
- decorative-border: #e5e5e5 (subtle; not for inputs)

## Accent Tokens (examples only — do not copy as defaults)
- --accent: chosen from product context
- --accent-hover: darker variant of --accent that still passes with --on-accent
- --on-accent: color that meets 4.5:1 on both --accent and --accent-hover  
  (Example: #0a0a0a on #60a5fa = 7.79; white on #1d4ed8 = 6.70)

## Semantic (verified with white text)
- success: #15803d
- warning: #b45309
- danger: #b91c1c

Light badges: pale tint (e.g. green-50) + the 700 color as text.

## Dark Mode Text (verified on #0a0a0a / #171717 / #262626)
- text: #fafafa
- text-muted: #a3a3a3
- success: #4ade80
- warning: #fbbf24
- danger: #f87171
- accent example: #60a5fa

Use these lighter values for text on dark surfaces, never as fills behind white text. For solid fills with white text, use the darker values under Semantic (#15803d, #b45309, #b91c1c).

## Dark Mode Surfaces
- bg: #0a0a0a
- surface: #171717
- surface-raised: #262626
- control-border: #7a7a7a (3:1 against dark surfaces)
- decorative-border: #404040 (subtle; not for inputs)

Surfaces lighten as they elevate.

## Radius
- buttons/inputs: 6–8px
- cards: 8–12px

## Shadow
- card: 0 1px 2px rgba(0,0,0,0.05)
- overlay: 0 8px 24px rgba(0,0,0,0.12)

## Contrast
- Text: ≥ 4.5:1 against its background.
- Control borders and focus indicators: ≥ 3:1 against adjacent colors. Decorative borders are exempt.
- Hover must not drop text contrast below 4.5:1. Prefer a darker fill over opacity.
