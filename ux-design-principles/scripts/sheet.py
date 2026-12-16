#!/usr/bin/env python3
"""Put many screen pictures into one, so a messy or odd one stands out beside the rest.

  sheet.py shots/*.png                 writes sheet.png
  sheet.py a.png b.png --out all.png   choose the name
  sheet.py shots/*.png --height 600    bigger pictures

Needs the same browser as audit.py.
"""
import argparse, html, pathlib, sys
sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from audit import Failed, Page, find_browser, opened


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("pictures", nargs="+"); p.add_argument("--out", default="sheet.png"); p.add_argument("--height", type=int, default=420)
    a = p.parse_args()
    files = [pathlib.Path(f).resolve() for f in a.pictures]
    gone = [str(f) for f in files if not f.is_file()]
    if gone: print("No such file:", *gone, file=sys.stderr); return 2
    browser = find_browser()
    if not browser: print("No Chrome, Edge, Brave or Chromium found. Set CHROME=/path/to/browser.", file=sys.stderr); return 2
    out = pathlib.Path(a.out).resolve(); page_file = out.with_suffix(".sheet.html"); page = None
    page_file.write_text("<!doctype html><meta charset=utf-8><style>body{margin:24px;background:#8a8a8a;font:14px system-ui;display:flex;flex-wrap:wrap;gap:24px}"
        f"figure{{margin:0}}img{{display:block;height:{a.height}px;max-width:1500px;object-fit:contain;object-position:left top}}figcaption{{margin-bottom:6px;color:#000}}</style>"
        + "".join(f"<figure><figcaption>{html.escape(f.stem)}</figcaption><img src='{html.escape(f.as_uri(), quote=True)}'></figure>" for f in files), encoding="utf-8")
    try:
        page = Page(browser); page("Emulation.setDeviceMetricsOverride", width=1600, height=200, deviceScaleFactor=1, mobile=False)
        page("Page.navigate", url=page_file.as_uri()); opened(page); page.photo(out, True)
    except (Failed, OSError) as e:
        print(f"Could not make the sheet: {e}", file=sys.stderr); return 2
    finally:
        if page: page.close()
        page_file.unlink(missing_ok=True)
    print(f"{len(files)} pictures in {out}"); return 0


if __name__ == "__main__":
    sys.exit(main())
