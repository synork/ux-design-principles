#!/usr/bin/env python3
"""Measure a page with audit.js.

  audit.py page.html                     phone width (390)
  audit.py page.html --width 1280        desktop
  audit.py page.html --dark              dark mode (system setting and data-theme="dark")
  audit.py page.html --shot out.png      also save a full-page screenshot

Needs Playwright: pip install playwright && playwright install chromium
Exit code: 0 nothing found, 1 problems found, 2 could not run.
"""
import argparse, json, pathlib, sys

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("page", help="an HTML file or a URL")
    p.add_argument("--width", type=int, default=390)
    p.add_argument("--height", type=int, default=844)
    p.add_argument("--dark", action="store_true")
    p.add_argument("--shot", metavar="PNG")
    p.add_argument("--json", action="store_true")
    a = p.parse_args()
    try:
        from playwright.sync_api import sync_playwright, Error
    except ImportError:
        print("Playwright is not installed. Run: pip install playwright && playwright install chromium\n"
              "Or paste scripts/audit.js into the browser console on the page.", file=sys.stderr)
        return 2
    url = a.page
    if "://" not in url:
        f = pathlib.Path(url).resolve()
        if not f.is_file():
            print(f"No such file: {f}", file=sys.stderr); return 2
        url = f.as_uri()
    source = pathlib.Path(__file__).with_name("audit.js").read_text(encoding="utf-8")
    with sync_playwright() as pw:
        browser = None
        for how in ({}, {"channel": "chrome"}, {"channel": "msedge"}):
            try: browser = pw.chromium.launch(**how); break
            except Error: continue
        if browser is None:
            print("No browser found. Run: playwright install chromium", file=sys.stderr); return 2
        page = browser.new_page(viewport={"width": a.width, "height": a.height}, color_scheme="dark" if a.dark else "light")
        try: page.goto(url, wait_until="load", timeout=30000)
        except Error as e:
            print(f"Could not open the page: {e.message.splitlines()[0]}", file=sys.stderr); return 2
        if a.dark: page.evaluate("document.documentElement.dataset.theme = 'dark'")
        page.wait_for_timeout(400)
        if a.shot: page.screenshot(path=a.shot, full_page=True)
        page.evaluate("t => { window.__uxAudit = { touch: t } }", a.width <= 600)
        r = page.evaluate(source)
        browser.close()
    if a.json:
        print(json.dumps(r, indent=2, ensure_ascii=False))
    else:
        c = r["checked"]
        print(f"{c['texts']} text items and {c['controls']} controls at {c['width']}px, {'dark' if a.dark else 'light'}: "
              f"{len(r['problems'])} problem(s)")
        for x in sorted(r["problems"], key=lambda x: x["type"]):
            print(f"  [{x['type']}] {x['where']}: {x['detail']}")
        for n in r["notes"]: print("  note:", n)
        print("Not checked: wording, hierarchy, whether screens agree, and screen reader behaviour.")
    return 1 if r["problems"] else 0

if __name__ == "__main__":
    sys.exit(main())
