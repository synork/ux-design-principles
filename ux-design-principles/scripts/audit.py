#!/usr/bin/env python3
"""Open a page in the browser you already have, photograph it and measure it with audit.js.

  audit.py page.html                          phone width (390), touch sizes
  audit.py page.html --width 1280             desktop
  audit.py page.html --dark                   dark mode (system setting and data-theme="dark")
  audit.py page.html --click "#add"           click first, then look. Repeat it to go deeper
  audit.py URL --do "type #name Dóri" --do "click #next" --do "wait .inbox"    several steps, in order
                                              also: key Escape, go URL, scroll SELECTOR, pause 500
  audit.py page.html --long                   words 40% longer, as in Hungarian or German
  audit.py page.html --click "#add" --halfway stop what moves after the last step halfway, and photograph it
  audit.py page.html --fits ".step"           how many of these are visible without scrolling
  audit.py page.html --within "#phone"        only this part, for a board that shows several screens
  audit.py page.html --shot out.png           choose where the picture goes

Needs Python 3.8+ and Chrome, Edge, Brave or Chromium. Nothing to install.
Set CHROME=/path/to/browser if yours is somewhere unusual.
To dismiss a false alarm you checked, copy its line into ux-audit-ok.txt in the folder you run this from,
and add " -- " and the reason. If the measurement changes, the alarm comes back.
To see many pictures at once: sheet.py a.png b.png
Exit code: 0 nothing found, 1 problems found, 2 could not run.
"""
import argparse, base64, json, os, pathlib, re, shutil, socket, struct, subprocess, sys, tempfile, time
from urllib.parse import urlparse


def find_browser():
    if os.environ.get("CHROME"):
        return os.environ["CHROME"]
    if sys.platform == "darwin":
        names = ["Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium", "Google Chrome Canary"]
        for base in ("/Applications", os.path.expanduser("~/Applications")):
            for n in names:
                f = f"{base}/{n}.app/Contents/MacOS/{n}"
                if os.path.exists(f):
                    return f
    if os.name == "nt":
        for base in filter(None, map(os.environ.get, ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"))):
            for n in (r"Google\Chrome\Application\chrome.exe", r"Microsoft\Edge\Application\msedge.exe",
                      r"BraveSoftware\Brave-Browser\Application\brave.exe"):
                if os.path.exists(os.path.join(base, n)):
                    return os.path.join(base, n)
    for n in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "brave-browser"):
        if shutil.which(n):
            return shutil.which(n)
    return None


class Failed(Exception):
    pass


class Socket:
    """The small part of WebSocket that talking to a local browser needs."""

    def __init__(self, url):
        u = urlparse(url)
        self.s = socket.create_connection((u.hostname, u.port), timeout=40)
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET {u.path} HTTP/1.1\r\nHost: {u.netloc}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                        f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        self.buf = b""
        while b"\r\n\r\n" not in self.buf:
            self._more()
        head, self.buf = self.buf.split(b"\r\n\r\n", 1)
        if b" 101 " not in head.split(b"\r\n")[0] + b" ":
            raise Failed("the browser refused the connection")

    def _more(self):
        d = self.s.recv(1 << 16)
        if not d:
            raise Failed("the browser closed the connection")
        self.buf += d

    def _take(self, n):
        while len(self.buf) < n:
            self._more()
        d, self.buf = self.buf[:n], self.buf[n:]
        return d

    def send(self, data, op=1):
        n, mask = len(data), os.urandom(4)
        size = bytes([0x80 | n]) if n < 126 else b"\xfe" + struct.pack(">H", n) if n < 65536 else b"\xff" + struct.pack(">Q", n)
        pad = (mask * (n // 4 + 1))[:n]
        body = (int.from_bytes(data, "big") ^ int.from_bytes(pad, "big")).to_bytes(n, "big")
        self.s.sendall(bytes([0x80 | op]) + size + mask + body)

    def recv(self):
        out = b""
        while True:
            a, b = self._take(2)
            n = b & 127
            if n == 126: n = struct.unpack(">H", self._take(2))[0]
            elif n == 127: n = struct.unpack(">Q", self._take(8))[0]
            d, op = self._take(n), a & 15
            if op == 8: raise Failed("the browser closed the connection")
            if op == 9: self.send(d, 10); continue
            if op == 10: continue
            out += d
            if a & 0x80: return out


class Page:
    def __init__(self, browser):
        self.dir = tempfile.mkdtemp(prefix="ux-audit-")
        cmd = [browser, "--headless=new", "--remote-debugging-port=0", f"--user-data-dir={self.dir}", "--no-first-run",
               "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-sync",
               "--hide-scrollbars", "--mute-audio", "--use-mock-keychain", "--password-store=basic"]
        if hasattr(os, "geteuid") and os.geteuid() == 0 and sys.platform.startswith("linux"):
            cmd.append("--no-sandbox")  # Chrome refuses to start as root otherwise
        self.p = subprocess.Popen(cmd + ["about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.n, self.events, self.session = 0, [], None
        try: self.connect()
        except Exception: self.close(); raise

    def connect(self):
        port = pathlib.Path(self.dir, "DevToolsActivePort")
        for _ in range(200):
            if self.p.poll() is not None: raise Failed("the browser did not start")
            lines = port.read_text().split("\n") if port.exists() else []
            if len(lines) > 1 and lines[1]: break
            time.sleep(.1)
        else:
            raise Failed("the browser took too long to start")
        self.ws = Socket(f"ws://127.0.0.1:{lines[0]}{lines[1]}")
        target = self("Target.createTarget", url="about:blank")["targetId"]
        self.session = self("Target.attachToTarget", targetId=target, flatten=True)["sessionId"]
        for d in ("Page", "Runtime"): self(f"{d}.enable")

    def __call__(self, method, **params):
        self.n += 1; me = self.n
        m = {"id": me, "method": method, "params": params}
        if self.session: m["sessionId"] = self.session
        self.ws.send(json.dumps(m).encode())
        while True:
            r = json.loads(self.ws.recv())
            if r.get("id") == me:
                if "error" in r: raise Failed(f"{method}: {r['error'].get('message')}")
                return r["result"]
            if r.get("method") == "Page.javascriptDialogOpening":  # an alert would freeze the page
                self.n += 1
                self.ws.send(json.dumps({"id": self.n, "method": "Page.handleJavaScriptDialog", "params": {"accept": False}, "sessionId": self.session}).encode())
            elif "method" in r: self.events.append(r)

    def js(self, code):
        r = self("Runtime.evaluate", expression=code, returnByValue=True, awaitPromise=True)
        if "exceptionDetails" in r:
            e = r["exceptionDetails"]
            raise Failed((e.get("exception") or {}).get("description", e.get("text", "script error")).split("\n")[0])
        return r["result"].get("value")

    def photo(self, path, full=False):
        a = {"format": "png"}
        if full:
            s = self("Page.getLayoutMetrics")["cssContentSize"]
            a.update(captureBeyondViewport=True, clip={"x": 0, "y": 0, "width": s["width"], "height": min(s["height"], 8000), "scale": 1})
        pathlib.Path(path).write_bytes(base64.b64decode(self("Page.captureScreenshot", **a)["data"]))

    def close(self):
        try: self.session = None; self("Browser.close")
        except Exception: pass
        try: self.p.wait(5)
        except subprocess.TimeoutExpired: self.p.kill(); self.p.wait()
        shutil.rmtree(self.dir, ignore_errors=True)


KEYS = {"Enter": 13, "Escape": 27, "Tab": 9, "ArrowDown": 40, "ArrowUp": 38, "ArrowLeft": 37, "ArrowRight": 39, "Backspace": 8, "Space": 32}

FIND = """const find = (r, s) => r.querySelector(s) || [...r.querySelectorAll("*")].reduce((a, x) => a || (x.shadowRoot && find(x.shadowRoot, s)), null);
    const inside = (a, b) => { for (; b; b = b.assignedSlot || b.parentElement || b.getRootNode().host) if (a === b) return true; return false; };"""


def aim(page, sel):
    box = page.js("""(s => { %s
        const e = find(document, s); if (!e) return null; e.scrollIntoView({block: 'nearest', behavior: 'instant'});
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        const at = r => { const t = r.elementFromPoint(x, y); return t?.shadowRoot && r !== t.shadowRoot ? at(t.shadowRoot) || t : t }, t = at(document);
        return r.width ? [x, y, !!t && (inside(e, t) || inside(t, e))] : null })(%s)""" % (FIND, json.dumps(sel)))
    if not box: raise Failed(f"nothing visible to click at {sel}")
    if not box[2]: raise Failed(f"{sel} is covered by something else, so a person could not click it")
    return box


def wait_for(page, code, what, seconds=15):
    end = time.time() + seconds
    while time.time() < end:
        try:
            if page.js(code): return
        except Failed: pass  # the page is changing under us
        time.sleep(.1)
    raise Failed(f"waited {seconds}s for {what}")


def opened(page):
    wait_for(page, "document.readyState === 'complete'", "the page to load", 30)
    page.js("Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3000))]).then(() => 1)")


def step(page, do, settle=.5):
    verb, _, rest = do.strip().partition(" ")
    if verb in ("click", "type"):
        sel, text = rest, None
        if verb == "type":  # the selector ends where the text starts: 'type #name Dóri', or with => if it has spaces
            sel, _, text = (x.strip() for x in rest.partition("=>")) if "=>" in rest else rest.partition(" ")
        x, y, _ = aim(page, sel)
        for t in ("mouseMoved", "mousePressed", "mouseReleased"):
            page("Input.dispatchMouseEvent", type=t, x=x, y=y, button="none" if t == "mouseMoved" else "left", clickCount=0 if t == "mouseMoved" else 1)
        if text is not None:
            page.js("void (document.activeElement?.select?.())"); page("Input.insertText", text=text)
    elif verb == "key":
        k = {"key": " " if rest == "Space" else rest, "code": rest, "windowsVirtualKeyCode": KEYS.get(rest, 0)}
        if rest not in KEYS: raise Failed(f"unknown key {rest}: use one of {', '.join(KEYS)}")
        page("Input.dispatchKeyEvent", type="keyDown", **k, **({"text": "\r"} if rest == "Enter" else {"text": " "} if rest == "Space" else {}))
        page("Input.dispatchKeyEvent", type="keyUp", **k)
    elif verb == "go":
        page("Page.navigate", url=rest); opened(page)
    elif verb == "wait":
        wait_for(page, "(s => { %s const e = find(document, s); return !!e && e.getBoundingClientRect().width > 0 })(%s)" % (FIND, json.dumps(rest)), rest)
    elif verb == "scroll":
        page.js("(s => { %s find(document, s)?.scrollIntoView({block: 'center', behavior: 'instant'}) })(%s)" % (FIND, json.dumps(rest)))
    elif verb == "pause":
        time.sleep(float(rest) / 1000)
    else:
        raise Failed(f"unknown step {verb!r}: use click, type, key, go, wait, scroll or pause")
    time.sleep(settle)


# Animations the browser knows about: CSS transitions, CSS animations and element.animate().
MOVING = """(() => { const all = document.getAnimations().filter(a => a.effect?.target && a.playState !== 'finished'); window.__uxMoving = all;
    return all.map(a => { const e = a.effect.target, t = a.effect.getComputedTiming(), n = Number.isFinite(t.duration) ? t.duration : 0;
      const props = a.transitionProperty || [...new Set(a.effect.getKeyframes().flatMap(k => Object.keys(k)))].filter(k => !/^(offset|easing|composite|computedOffset)$/.test(k)).join(' ');
      return { what: e.localName + (e.id ? '#' + e.id : typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/)[0] : '') + (a.effect.pseudoElement || ''), props, ms: Math.round(n) } }) })()"""


def seek(page, part):
    page.js("""(p => { for (const a of window.__uxMoving) { const t = a.effect.getComputedTiming(), d = Number.isFinite(t.duration) ? t.duration : 0;
        a.pause(); a.currentTime = (t.delay || 0) + d * p } })(%s)""" % part)
    time.sleep(.05)
    return page("Page.captureScreenshot", format="png")["data"]


def halfway(page, last, start, shot):
    """Freeze what the last step sets in motion. Returns (problems, notes, picture)."""
    problems, notes = [], []
    page("Animation.enable"); page("Animation.setPlaybackRate", playbackRate=.02)
    step(page, last, .06) if last else start()
    found = [m for m in page.js(MOVING) if m["ms"] > 1]
    names = ", ".join(sorted({f"{m['what']} ({m['props']}, {m['ms']}ms)" for m in found})[:8])
    picture = None
    if not found:
        problems.append({"type": "motion", "where": last or "opening the page", "detail": "nothing was animated. Scripts that move things frame by frame can't be seen from here"})
    else:
        wide = "document.scrollingElement.scrollWidth > innerWidth + 1 && !/hidden|clip/.test(getComputedStyle(document.documentElement).overflowX + getComputedStyle(document.body).overflowX)"
        a = seek(page, .001); early = page.js(wide); b = seek(page, .5); spill = early or page.js(wide); c = seek(page, .999)
        if spill and not page.js(wide): problems.append({"type": "motion", "where": names, "detail": "the page scrolls sideways while this moves"})
        seek(page, .5); picture = shot.with_name(shot.stem + "-halfway.png"); picture.write_bytes(base64.b64decode(b))
        notes.append(f"animated: {names}")
        if b in (a, c): problems.append({"type": "motion", "where": names, "detail": "runs, but halfway looks the same as the " + ("start" if b == a else "end") + ": people see a jump, or nothing"})
    page("Animation.setPlaybackRate", playbackRate=1); page.js("window.__uxMoving.forEach(a => { try { a.finish() } catch { a.cancel() } })")
    return problems, notes, picture


TRAVELS = re.compile(r"transform|translate|scale|rotate|left|right|top|bottom|width|height|margin|inset|offset", re.I)


def dismissed(problems):
    """Alarms someone already checked, one per line in ux-audit-ok.txt: the printed line, ' -- ', the reason."""
    f = pathlib.Path("ux-audit-ok.txt")
    if not f.is_file(): return problems, 0, []
    ok, bad = set(), []
    for line in f.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line.startswith("["): continue
        text, _, why = line.partition(" -- ")
        if why.strip(): ok.add(text.strip())
        else: bad.append(f"ux-audit-ok.txt: no reason given, so this still counts: {text}")
    left = [p for p in problems if said(p) not in ok]
    return left, len(problems) - len(left), bad


def said(p): return f"[{p['type']}] {p['where']}: {p['detail']}"


class Step(argparse.Action):  # --click and --do share one list, so their order is kept
    def __call__(self, parser, ns, value, option=None):
        ns.steps = (ns.steps or []) + [f"click {value}" if option == "--click" else value]


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("page", help="an HTML file or a URL")
    p.add_argument("--width", type=int, default=390)
    p.add_argument("--height", type=int, help="default 844 on a phone, 800 on a desktop")
    p.add_argument("--dark", action="store_true")
    p.add_argument("--touch", action="store_true", help="ask for 44px targets at any width, for tablets and kiosks")
    p.add_argument("--click", action=Step, dest="steps", metavar="SELECTOR")
    p.add_argument("--do", action=Step, dest="steps", metavar="STEP")
    p.add_argument("--long", action="store_true")
    p.add_argument("--halfway", action="store_true")
    p.add_argument("--within", metavar="SELECTOR")
    p.add_argument("--fits", metavar="SELECTOR")
    p.add_argument("--shot", metavar="PNG")
    p.add_argument("--json", action="store_true")
    a = p.parse_args(); a.steps = a.steps or []
    phone = a.width <= 600
    height = a.height or (844 if phone else 800)
    url, name = a.page, "page"
    if not re.match(r"(https?|file)://", url):
        f = pathlib.Path(url).resolve()
        if not f.is_file():
            print(f"No such file: {f}", file=sys.stderr); return 2
        url, name = f.as_uri(), f.stem if f.stem != "index" else f"{f.parent.name}-index"
    browser = find_browser()
    if not browser:
        print("No Chrome, Edge, Brave or Chromium found. Set CHROME=/path/to/browser,\n"
              "or paste scripts/audit.js into the browser console on the page.", file=sys.stderr)
        return 2
    page = None
    try:
        page = Page(browser)
        page("Emulation.setDeviceMetricsOverride", width=a.width, height=height, deviceScaleFactor=2 if phone else 1, mobile=False)
        if phone or a.touch: page("Emulation.setTouchEmulationEnabled", enabled=True)
        page("Emulation.setEmulatedMedia", features=[{"name": "prefers-color-scheme", "value": "dark" if a.dark else "light"}])
        def start():
            r = page("Page.navigate", url=url)
            if r.get("errorText"): raise Failed(f"could not open the page: {r['errorText']}")
            opened(page)
            if a.dark: page.js("void (document.documentElement.dataset.theme = 'dark')")
        start(); time.sleep(.4)
        before, last = (a.steps[:-1], a.steps[-1]) if a.halfway and a.steps else (a.steps, None)
        for do in before: step(page, do)
        if a.shot: shot = pathlib.Path(a.shot)
        else:
            d = pathlib.Path(tempfile.gettempdir(), "ux-audit"); d.mkdir(exist_ok=True)
            shot = d / f"{name}-{a.width}{'-dark' if a.dark else ''}{'-clicked' if a.steps else ''}{'-long' if a.long else ''}.png"
        moved, said_moved, mid = halfway(page, last, start, shot) if a.halfway else ([], [], None)
        if a.halfway: time.sleep(.4)
        shots = [str(mid)] if mid else []
        def pictures():
            page.photo(shot); shots.append(str(shot))
            if page.js("document.scrollingElement.scrollHeight > innerHeight + 20"):
                full = shot.with_name(shot.stem + "-full.png"); page.photo(full, True); shots.append(str(full))
        if not a.long: pictures()
        opts = {"within": a.within, "fits": a.fits, "long": a.long, **({"touch": True} if phone or a.touch else {"touch": False})}
        page.js(f"void (window.__uxAudit = {json.dumps(opts)})")
        r = page.js(pathlib.Path(__file__).with_name("audit.js").read_text(encoding="utf-8"))
        if a.long: pictures()  # after, so the picture shows the long words
        if a.halfway:  # once more for people who turned motion off
            page("Emulation.setEmulatedMedia", features=[{"name": "prefers-color-scheme", "value": "dark" if a.dark else "light"}, {"name": "prefers-reduced-motion", "value": "reduce"}])
            start(); time.sleep(.4)
            for do in before: step(page, do)
            page("Animation.setPlaybackRate", playbackRate=.02)
            step(page, last, .06) if last else start()
            still = sorted({f"{m['what']} ({m['props']}, {m['ms']}ms)" for m in page.js(MOVING) if m["ms"] > 10 and TRAVELS.search(m["props"])})
            if still: moved.append({"type": "motion", "where": ", ".join(still[:5]), "detail": "still moves when the user has reduced motion turned on"})
        r["problems"] += moved; r["notes"] += said_moved
    except (Failed, OSError) as e:
        print(f"Could not check the page: {e}", file=sys.stderr); return 2
    finally:
        if page: page.close()
    for e in page.events:
        if e["method"] == "Runtime.exceptionThrown":
            d = e["params"]["exceptionDetails"]
            text = (d.get("exception") or {}).get("description", d.get("text", "")).split("\n")[0]
            r["problems"].append({"type": "script", "where": f"line {d.get('lineNumber', 0) + 1}", "detail": text})
    r["pictures"] = shots
    r["problems"], r["dismissed"], unexplained = dismissed(r["problems"]); r["notes"] += unexplained
    if a.json:
        print(json.dumps(r, indent=2, ensure_ascii=False))
    else:
        c = r["checked"]
        print(f"{c['texts']} text items and {c['controls']} controls at {c['width']}px, {'dark' if a.dark else 'light'}: {len(r['problems'])} problem(s)")
        if r.get("fits"): print(" ", r["fits"])
        for x in sorted(r["problems"], key=lambda x: x["type"]): print(" ", said(x))
        if r["dismissed"]: print(f"  {r['dismissed']} alarm(s) left out: dismissed in ux-audit-ok.txt")
        for n in r["blind"]: print("  NOT MEASURED:", n)
        for n in r["notes"]: print("  note:", n)
        print("Now open the picture and look at it:", *shots, sep="\n  ")
        print("Not checked: wording, hierarchy, whether screens agree, and screen reader behaviour.")
    return 1 if r["problems"] else 0


if __name__ == "__main__":
    try: code = main(); sys.stdout.flush()
    except BrokenPipeError: code = 1; os.dup2(os.open(os.devnull, os.O_WRONLY), 1)  # output was cut short, as with "| head"
    sys.exit(code)
