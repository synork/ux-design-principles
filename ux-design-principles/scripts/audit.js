/* UI audit. Run it with audit.py, or paste it into a browser console on the page.
   Measures text contrast, target size, names, labels, focus, input borders, type sizes,
   covered or cut-off content, and sideways scrolling. It only finds what can be measured.
   Options, set before it runs: window.__uxAudit = { touch: true, within: "#phone", fits: ".row" } */
(() => {
  const opts = Object.assign({ touch: innerWidth <= 600 || matchMedia("(pointer: coarse)").matches }, window.__uxAudit);
  const area = opts.within ? document.querySelector(opts.within) : document.body;
  if (!area) throw new Error(`nothing matches ${opts.within}`);
  const problems = [], notes = [], all = s => [...area.querySelectorAll(s)];
  const where = e => {
    const id = e.id ? "#" + e.id : "", cls = typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : "";
    const txt = (e.getAttribute("aria-label") || e.textContent || e.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 30);
    return e.tagName.toLowerCase() + id + cls + (txt ? ` "${txt}"` : "");
  };
  // The same fault on fifteen identical rows is one problem.
  const kinds = new Map();
  const add = (type, e, detail) => {
    const key = type + detail + (e ? e.tagName + (typeof e.className === "string" ? e.className.trim().split(/\s+/)[0] : "") : ""), old = e && kinds.get(key);
    if (old) { old.count = (old.count || 1) + 1; return; }
    const p = { type, where: e ? where(e) : "page", detail }; problems.push(p); kinds.set(key, p);
  };

  // ---- colour ----
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const cache = {};
  const rgba = s => cache[s] ||= (() => {
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "#000"; ctx.fillStyle = s; ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
  })();
  const mix = (a, b, k) => [0, 1, 2].map(i => a[i] * k + b[i] * (1 - k));
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  const lum = c => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const hex = c => "#" + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
  // The colour on screen at an element, with ink drawn on top if given. Handles alpha and opacity.
  const seen = (el, ink) => {
    const chain = []; for (let e = el; e; e = e.parentElement) chain.unshift(getComputedStyle(e));
    const draw = (i, back) => {
      const s = chain[i], bg = rgba(s.backgroundColor); let c = mix(bg, back, bg[3]);
      if (i < chain.length - 1) c = draw(i + 1, c); else if (ink) c = mix(ink, c, ink[3]);
      return mix(c, back, +s.opacity);
    };
    return draw(0, scheme);
  };
  const scheme = getComputedStyle(document.documentElement).colorScheme.includes("dark") && matchMedia("(prefers-color-scheme: dark)").matches ? [18, 18, 18] : [255, 255, 255];
  const overImage = el => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== "none") return true; if (rgba(s.backgroundColor)[3] === 1) return false; } return false; };

  // A picture, video or drawing that sits under the text without being its parent.
  const overPicture = n => {
    const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(), e = n.parentElement;
    for (const x of document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)) {
      if (x === e || e.contains(x)) continue;
      if (x.closest("img,svg,video,canvas,picture")) return !x.closest("svg")?.contains(e);
      if (rgba(getComputedStyle(x).backgroundColor)[3] === 1) return false;
    }
    return false;
  };

  const shown = e => {
    if (!e.checkVisibility || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1;
  };
  const off = e => e.closest(":disabled,[aria-disabled=true],[inert]");

  // ---- text ----
  const sizes = {}, weights = {}, seenPairs = new Set(), texts = []; let byEye = 0;
  const walk = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, e = n.parentElement;
    if (!n.textContent.trim() || e.closest("script,style,noscript,template,svg") || !shown(e)) continue;
    texts.push(n);
    const s = getComputedStyle(e), px = parseFloat(s.fontSize), w = +s.fontWeight;
    sizes[px] = (sizes[px] || 0) + 1; weights[w] = (weights[w] || 0) + 1;
    if (off(e) || !/[\p{L}\p{N}]/u.test(n.textContent)) continue;
    if (overImage(e) || overPicture(n)) { byEye++; continue; }
    check(e, rgba(s.color), px, w, "");
  }
  function check(e, ink, px, w, label) {
    const a = seen(e, ink), b = seen(e), need = px >= 24 || (px >= 18.66 && w >= 700) ? 3 : 4.5, r = ratio(a, b);
    const key = hex(a) + hex(b) + need + label;
    if (r < need && !seenPairs.has(key)) { seenPairs.add(key); add("contrast", e, `${label}${hex(a)} on ${hex(b)} is ${r.toFixed(2)}, needs ${need}`); }
  }
  if (byEye) notes.push(`${byEye} text item(s) sit on an image or gradient: check their contrast by eye.`);
  const small = Object.keys(sizes).map(Number).filter(v => v < 12);
  if (small.length) add("type", null, `text smaller than 12px: ${small.join(", ")}`);
  if (Object.keys(sizes).length > 4) notes.push(`${Object.keys(sizes).length} font sizes in use: ${Object.keys(sizes).map(Number).sort((a, b) => a - b).join(", ")}. Four is the usual limit in an app.`);
  if (Object.keys(weights).length > 2) notes.push(`${Object.keys(weights).length} font weights in use: ${Object.keys(weights).join(", ")}.`);

  // ---- controls ----
  const SEL = "button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=menuitem],[role=option],[tabindex]:not([tabindex='-1'])";
  const FIELD = "input:not([type=hidden],[type=submit],[type=button],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file],[type=image]),select,textarea";
  const controls = all(SEL).filter(e => shown(e) || [...(e.labels || [])].some(shown));
  const byId = ids => (ids || "").split(/\s+/).map(i => document.getElementById(i)?.textContent || "").join(" ").trim();
  for (const e of controls) {
    const field = e.matches(FIELD), s = getComputedStyle(e);
    // size: a label extends the target of its input
    const rs = [e, ...(e.labels || [])].filter(shown).map(x => x.getBoundingClientRect());
    const best = field ? [e.getBoundingClientRect()] : rs;
    const W = Math.max(...best.map(r => r.right)) - Math.min(...best.map(r => r.left)), H = Math.max(...best.map(r => r.bottom)) - Math.min(...best.map(r => r.top));
    const inline = e.matches("a[href]") && s.display === "inline" && e.parentElement.textContent.trim() !== e.textContent.trim();
    const min = opts.touch ? 44 : 24;
    const away = best.every(r => r.bottom + scrollY <= 0 || r.right + scrollX <= 0); // a skip link, waiting off screen
    if (!inline && !away && !off(e) && (W < min - .5 || H < min - .5)) add("target", e, `${Math.round(W)}x${Math.round(H)}, needs ${min}x${min}${opts.touch ? " on touch" : ""}`);
    // name
    const given = e.getAttribute("aria-label")?.trim() || byId(e.getAttribute("aria-labelledby")) || [...(e.labels || [])].map(l => l.textContent).join(" ").trim() || e.title?.trim();
    const own = e.matches("input,select,textarea") ? (e.matches("[type=submit],[type=button],[type=reset]") ? e.value || e.type : e.matches("[type=image]") ? e.alt : "") : e.textContent.trim() || [...e.querySelectorAll("img[alt],[aria-label],svg title")].map(x => x.alt || x.getAttribute("aria-label") || x.textContent).join("").trim();
    if (!given && !own) add("name", e, e.placeholder ? "only a placeholder, no label" : "no accessible name");
    if (!field) continue;
    if (e.placeholder && !e.value && !off(e) && !overImage(e)) check(e, rgba(getComputedStyle(e, "::placeholder").color), parseFloat(s.fontSize), 400, "placeholder ");
    if (opts.touch && parseFloat(s.fontSize) < 16) add("type", e, `${s.fontSize} field: iOS zooms the page below 16px`);
    if (!off(e) && !overImage(e.parentElement)) {
      const out = seen(e.parentElement), fill = ratio(seen(e), out);
      const edge = ["Top", "Right", "Bottom", "Left"].filter(k => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== "none").map(k => ratio(mix(rgba(s[`border${k}Color`]), out, rgba(s[`border${k}Color`])[3]), out));
      const r = Math.max(fill, ...edge);
      const ps = getComputedStyle(e.parentElement), wrapped = !edge.length && ["Top", "Bottom"].some(k => parseFloat(ps[`border${k}Width`]) > 0);
      const page = e.tagName === "TEXTAREA" && !edge.length && e.clientHeight >= 150; // a writing surface, as in a mail app
      if (r < 3 && page) notes.push(`${where(e)} has no edge. Fine if it fills a sheet people write on, not inside a form.`);
      else if (r < 3 && !wrapped) add("border", e, `the field's edge is ${r.toFixed(2)} against what is around it, needs 3`);
    }
  }

  // ---- focus ----
  const still = document.head.appendChild(Object.assign(document.createElement("style"), { textContent: "*,*::before,*::after{transition:none!important;animation:none!important}" }));
  const before = document.activeElement, sx = scrollX, sy = scrollY;
  const styles = e => [...[e, e.parentElement, ...(e.labels || []), e.nextElementSibling, ...[...e.querySelectorAll("*")].slice(0, 30)].filter(Boolean).map(x => getComputedStyle(x)), getComputedStyle(e, "::before"), getComputedStyle(e, "::after")];
  const look = e => styles(e).map(s => { return { o: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && rgba(s.outlineColor)[3] > 0 ? s.outlineStyle + s.outlineWidth + s.outlineColor : "", sh: s.boxShadow, rest: s.borderColor + s.borderWidth + s.backgroundColor + s.color + s.textDecorationLine }; });
  let shadowOnly = 0;
  for (const e of controls.filter(e => !off(e) && e.tabIndex >= 0).slice(0, 300)) {
    document.activeElement?.blur?.(); const a = look(e);
    e.focus({ preventScroll: true, focusVisible: true }); if (document.activeElement !== e) continue;
    const b = look(e), d = k => b.some((x, i) => x[k] !== a[i]?.[k]);
    if (!d("o") && !d("sh") && !d("rest")) add("focus", e, "nothing changes when it gets focus");
    const s = getComputedStyle(e);
    // a transparent outline is invisible here but drawn in high-contrast mode
    if (!d("o") && d("sh") && !d("rest") && (s.outlineStyle === "none" || !parseFloat(s.outlineWidth))) shadowOnly++;
    if (d("o") && s.outlineStyle !== "auto" && s.outlineStyle !== "none" && !overImage(e.parentElement)) {
      const g = seen(e.parentElement), r = ratio(mix(rgba(s.outlineColor), g, rgba(s.outlineColor)[3]), g);
      if (r < 3) add("focus", e, `focus ring is ${r.toFixed(2)} against its background, needs 3`);
    }
  }
  document.activeElement?.blur?.(); before?.focus?.({ preventScroll: true }); still.remove(); scrollTo(sx, sy);
  if (shadowOnly) add("focus", null, `${shadowOnly} control(s) show focus only with a shadow, which high-contrast mode removes. Use outline.`);

  // ---- clickable things that are not controls ----
  const fake = all("*").filter(e => !e.closest(SEL) && !e.closest("label") && shown(e) &&
    (e.hasAttribute("onclick") || (getComputedStyle(e).cursor === "pointer" && getComputedStyle(e.parentElement).cursor !== "pointer")));
  for (const e of fake.slice(0, 20)) add("semantics", e, "looks clickable but is not a button or link");
  if (!controls.length && texts.length) add("semantics", null, "no real buttons, links or fields. Fine for a picture of a UI, not for a working one");
  for (const i of all("img:not([alt])")) if (shown(i)) add("name", i, "image has no alt attribute");

  // ---- layout ----
  const root = document.scrollingElement;
  if (opts.touch && !opts.within && !document.querySelector("meta[name=viewport]")) add("layout", null, "no viewport meta tag, so phones show a shrunken desktop page");
  if (root.scrollWidth > innerWidth + 1) add("layout", null, `page is ${root.scrollWidth}px wide in a ${innerWidth}px window: it scrolls sideways`);
  const scrollers = [root, ...all("*").filter(e => e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > 120)];
  const hidden = new Set(); let toast = false;
  for (const sc of scrollers) {
    const old = sc.scrollTop; sc.scrollTo({ top: 1e7, behavior: "instant" });
    if (sc !== root) sc.scrollIntoView({ block: "center", behavior: "instant" });
    for (const n of texts) {
      const e = n.parentElement; if (!sc.contains(e) || hidden.has(e)) continue;
      const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      const top = document.elementFromPoint(x, y); if (!top || top.contains(e) || e.contains(top)) continue;
      let o = top; while (o && !/fixed|absolute|sticky/.test(getComputedStyle(o).position)) o = o.parentElement;
      if (!o || o.contains(e) || o.closest("dialog,[popover],[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[role=tooltip]")) continue;
      if (o.closest("[role=status],[role=alert],[aria-live]")) { hidden.add(e); if (!toast) notes.push(`a message covers ${where(e)} while it shows. Check that it never sits on a control people need next.`); toast = true; continue; }
      const v = sc === root ? { top: 0, height: innerHeight } : sc.getBoundingClientRect(), q = o.getBoundingClientRect();
      if (q.top + q.height / 2 > v.top + v.height / 2) { hidden.add(e); add("covered", e, `hidden behind ${where(o)} even when scrolled to the end`); }
    }
    sc.scrollTo({ top: old, behavior: "instant" });
  }
  scrollTo(sx, sy);

  // ---- cut off: outside a box that hides its overflow, so nobody can scroll to it ----
  const clips = (s, ax) => /hidden|clip/.test(s["overflow" + ax]), scrolls = (s, ax) => /auto|scroll/.test(s["overflow" + ax]);
  const boxes = e => { // every box that limits what is seen of e, nearest first
    const out = []; let c = e;
    while (c && c !== document.documentElement) {
      const s = getComputedStyle(c); if (s.position === "fixed") break;
      c = s.position === "absolute" ? c.offsetParent : c.parentElement;
      if (c && c !== document.body && c !== document.documentElement && getComputedStyle(c).overflow !== "visible") out.push(c);
    }
    return out;
  };
  const pageClips = ax => [document.documentElement, document.body].some(x => clips(getComputedStyle(x), ax));
  let ellipsis = 0; const cut = new Set();
  for (const n of texts) {
    const e = n.parentElement; if (cut.has(e) || hidden.has(e) || e.closest("[aria-hidden=true],[inert]")) continue;
    const g = document.createRange(); g.selectNodeContents(n); let r = g.getBoundingClientRect(), by = null, skip = false;
    for (let x = e; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).transform !== "none") skip = true; // carousels, drawers
    if (skip) continue;
    for (const b of boxes(e)) {
      const s = getComputedStyle(b), q = b.getBoundingClientRect();
      if (q.width < 3 || q.height < 3) { skip = true; break; } // closed on purpose, or text for screen readers
      if (s.textOverflow === "ellipsis" || s.webkitLineClamp !== "none") { if (r.right > q.right + 1 || r.bottom > q.bottom + 1) ellipsis++; r = q; continue; }
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      if ((clips(s, "X") && x > q.right) || (clips(s, "Y") && y > q.bottom)) { by = b; break; }
      r = scrolls(s, "X") || scrolls(s, "Y") ? q : r;
    }
    if (!skip && !by && ((pageClips("Y") && r.top + r.height / 2 > innerHeight) || (pageClips("X") && r.left + r.width / 2 > innerWidth))) by = document.body;
    if (!skip && by) { cut.add(e); }
    if (!skip && by && cut.size === 1 && controls.length) add("cut off", e, `outside ${by === document.body ? "the window" : where(by)}, which hides what doesn't fit and can't be scrolled`);
  }
  if (cut.size && !controls.length) notes.push(`${cut.size} text item(s) are cut off by a box. Normal in a picture of a list that goes on, a bug in a real page.`);
  if (cut.size > 1 && controls.length) problems.find(p => p.type === "cut off").count = cut.size;
  if (ellipsis) notes.push(`${ellipsis} text item(s) are shortened with "…". Check that the missing part isn't the useful part.`);

  // ---- hidden in the HTML, still on screen ----
  for (const e of all("[hidden]:not([hidden=until-found])")) if (shown(e)) add("state", e, "has the hidden attribute but still shows, because a CSS display rule overrides it");

  // ---- how many fit ----
  let fits;
  if (opts.fits) {
    const list = all(opts.fits).filter(shown), ok = list.filter(e => {
      const r = e.getBoundingClientRect(), lim = boxes(e).map(b => b.getBoundingClientRect()).concat({ left: 0, top: 0, right: innerWidth, bottom: innerHeight });
      return lim.every(q => r.left >= q.left - 2 && r.top >= q.top - 2 && r.right <= q.right + 2 && r.bottom <= q.bottom + 2);
    });
    fits = `${ok.length} of ${list.length} "${opts.fits}" are fully visible without scrolling`;
  }

  // ---- signs that nobody decided ----
  const vis = all("*").filter(e => !e.closest("svg") && shown(e)), cs = new Map(vis.map(e => [e, getComputedStyle(e)]));
  const caps = new Set(texts.map(n => n.parentElement).filter(e => { const s = getComputedStyle(e), t = e.textContent.trim(); return parseFloat(s.fontSize) <= 13 && t.length > 3 && (s.textTransform === "uppercase" || (t === t.toUpperCase() && /\p{L}{4}/u.test(t))); }));
  if (caps.size >= 4) notes.push(`${caps.size} small labels in capitals. Most of them can usually go, or become normal text.`);
  const grads = vis.filter(e => /gradient/.test(cs.get(e).backgroundImage));
  if (grads.length >= 4) notes.push(`${grads.length} gradients. Keep the ones that mean something.`);
  const boxed = e => { const s = cs.get(e) || getComputedStyle(e); return ["Top", "Right", "Bottom", "Left"].every(k => parseFloat(s[`border${k}Width`]) > 0 && rgba(s[`border${k}Color`])[3] > 0); };
  const nested = vis.filter(e => { if (e.matches(SEL) || !boxed(e)) return false; for (let x = e.parentElement; x && area.contains(x); x = x.parentElement) if (boxed(x)) return true; return false; });
  if (nested.length >= 3) notes.push(`${nested.length} bordered boxes sit inside other bordered boxes. Try spacing and alignment instead.`);
  const stock = new Set("#6366f1 #4f46e5 #818cf8 #8b5cf6 #7c3aed #a78bfa #a855f7 #9333ea #3b82f6 #2563eb".split(" "));
  const used = new Set(vis.flatMap(e => [cs.get(e).backgroundColor, cs.get(e).color]).map(c => hex(rgba(c))).filter(c => stock.has(c)));
  if (used.size) notes.push(`${[...used].join(", ")}: the blue or purple that generated pages start from. Keep it only if the product gives a reason.`);

  for (const p of problems) if (p.count) { p.where += ` and ${p.count - 1} more`; }
  return { fits, checked: { texts: texts.length, controls: controls.length, width: innerWidth, touch: opts.touch }, problems, notes };
})();
