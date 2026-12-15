#!/usr/bin/env python3
"""Generate a light + dark UI palette whose contrast is already checked.

  palette.py --hue 160            no brand colour: build everything from one hue (0-360)
  palette.py --brand "#e11d48"    keep this exact brand colour as the accent fill
  palette.py --check FG BG [...]  contrast ratio of hex pairs

Prints CSS variables, then the contrast of every pair. Exit code 1 if a pair fails.
Standard library only.
"""
import argparse, math, sys

# ---------- colour maths ----------
def to_lin(v): return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
def to_srgb(v): return 12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055

def hex_rgb(h):
    h = h.strip().lstrip("#")
    if len(h) == 3: h = "".join(c * 2 for c in h)
    if len(h) != 6 or any(c not in "0123456789abcdefABCDEF" for c in h):
        sys.exit(f"not a hex colour: {h!r} (use #rgb or #rrggbb)")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))

def lum(h):
    r, g, b = (to_lin(v) for v in hex_rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)

def oklch_lin(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    return (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)

def oklch(L, C, H):
    """OKLCH to hex. Lowers chroma until the colour fits sRGB, so lightness is kept."""
    fits = lambda c: all(-1e-4 <= v <= 1 + 1e-4 for v in oklch_lin(L, c, H))
    if not fits(C):
        lo, hi = 0.0, C
        for _ in range(24):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if fits(mid) else (lo, mid)
        C = lo
    return "#" + "".join(f"{round(255 * to_srgb(min(1, max(0, v)))):02x}" for v in oklch_lin(L, C, H))

def to_oklch(h):
    r, g, b = (to_lin(v) for v in hex_rgb(h))
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    b2 = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(a, b2), math.degrees(math.atan2(b2, a)) % 360

# ---------- palette ----------
# name: (lightness, chroma). One hue tints every neutral.
NEUTRALS = {
    "light": {"bg": (.975, .006), "surface": (.995, .002), "sunken": (.955, .008), "line": (.905, .010),
              "control-line": (.600, .018), "text": (.240, .015), "text-muted": (.480, .018)},
    "dark": {"bg": (.170, .008), "surface": (.215, .010), "raised": (.265, .012), "line": (.350, .014),
             "control-line": (.620, .016), "text": (.950, .006), "text-muted": (.760, .012)},
}
SEMANTIC = {"success": 150, "warning": 70, "danger": 27}

def accent(fill):
    """Text colour for a fill, and a hover fill that moves away from that text colour."""
    L, C, H = to_oklch(fill)
    on = next((c for c in ("#ffffff", oklch(.17, .02, H), "#000000") if ratio(c, fill) >= 4.5), "#000000")
    return on, oklch(L - .06 if on == "#ffffff" else min(.97, L + .05), C, H)

def build(hue, brand=None):
    chroma = 1.0
    if brand:
        _, c, hue = to_oklch(brand)
        chroma = 0.0 if c < .02 else 1.0      # grey or black brand: untinted neutrals
    out = {}
    for mode in ("light", "dark"):
        t = {k: oklch(L, C * chroma, hue) for k, (L, C) in NEUTRALS[mode].items()}
        light = mode == "light"
        t["accent"] = brand or oklch(.50 if light else .78, .13, hue)
        if brand and ratio(brand, t["surface"]) < 1.5:      # black on dark, white on light
            t["accent"] = t["text"]
        t["on-accent"], t["accent-hover"] = accent(t["accent"])
        t["accent-text"] = oklch(.47 if light else .80, .12 * chroma, hue)
        t["focus"] = t["accent-text"]
        for name, h in SEMANTIC.items():
            t[name + "-text"] = oklch(.45 if light else .82, .12, h)
            t[name + "-tint"] = oklch(.955 if light else .290, .030 if light else .045, h)
        t["danger-fill"] = oklch(.50, .18, SEMANTIC["danger"])
        t["on-danger"] = "#ffffff"
        out[mode] = t
    return out

def pairs(t):
    grounds = [g for g in ("bg", "surface", "sunken", "raised") if g in t]
    for g in grounds:
        for fg in ("text", "text-muted", "accent-text", "success-text", "warning-text", "danger-text"):
            yield fg, g, 4.5
        yield "control-line", g, 3.0
        yield "focus", g, 3.0
    yield "on-accent", "accent", 4.5
    yield "on-accent", "accent-hover", 4.5
    yield "on-danger", "danger-fill", 4.5
    for s in SEMANTIC:
        yield s + "-text", s + "-tint", 4.5

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--hue", type=float)
    g.add_argument("--brand")
    g.add_argument("--check", nargs="+", metavar="HEX")
    a = p.parse_args()
    if a.check:
        if len(a.check) % 2: sys.exit("--check needs pairs: FG BG [FG BG ...]")
        for fg, bg in zip(a.check[::2], a.check[1::2]):
            r = ratio(fg, bg)
            print(f"{fg} on {bg}: {r:.2f}  text {'pass' if r >= 4.5 else 'FAIL'} (4.5)  "
                  f"control or focus {'pass' if r >= 3 else 'FAIL'} (3.0)")
        return 0
    if a.brand: a.brand = "#" + "".join(f"{round(v * 255):02x}" for v in hex_rgb(a.brand))
    pal, bad = build(a.hue, a.brand), 0
    for mode, sel in (("light", ":root"), ("dark", '[data-theme="dark"]')):
        print(sel + " {\n" + "\n".join(f"  --{k}: {v};" for k, v in pal[mode].items()) + "\n}")
    for mode, t in pal.items():
        print(f"\n/* {mode}: lowest ratios first */")
        for r, fg, bg, need in sorted((ratio(t[f], t[b]), f, b, n) for f, b, n in pairs(t)):
            if r < need: bad += 1
            print(f"/* {r:5.2f} (needs {need}) {fg} on {bg}{'  FAIL' if r < need else ''} */")
    for mode, t in pal.items():
        if ratio(t["accent"], t["surface"]) < 3:
            print(f"\n/* note, {mode}: the accent fill is under 3:1 on surface. Fine for a button with a text label; "
                  "use accent-text for links, icons and selected states. */")
    if not a.brand and 225 <= a.hue % 360 <= 315:
        print("\n/* note: blue and purple are what generated pages start from. Keep this hue only if you can "
              "name something in the product that is this colour. */")
    if a.brand and abs((to_oklch(a.brand)[2] - SEMANTIC["danger"] + 180) % 360 - 180) < 25 and to_oklch(a.brand)[1] > .08:
        print("\n/* note: this brand is close to danger red. Give destructive actions an outline, an icon "
              "and a named label, and keep them away from the primary button. */")
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main())
