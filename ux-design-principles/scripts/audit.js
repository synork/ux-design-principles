/* UI audit. Run it with audit.py, or paste it into a browser console on the page.
   Measures text contrast, target size, names, labels, focus, input borders, type sizes,
   covered content and sideways scrolling. It only finds what can be measured. */
(() => {
  const opts = Object.assign({ touch: innerWidth <= 600 || matchMedia("(pointer: coarse)").matches }, window.__uxAudit);
  const problems = [], notes = [];
  const where = e => {
    const id = e.id ? "#" + e.id : "", cls = typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : "";
    const txt = (e.getAttribute("aria-label") || e.textContent || e.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 30);
    return e.tagName.toLowerCase() + id + cls + (txt ? ` "${txt}"` : "");
  };
  const add = (type, e, detail) => problems.push({ type, where: e ? where(e) : "page", detail });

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

  const shown = e => {
    if (!e.checkVisibility || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1;
  };
  const off = e => e.closest(":disabled,[aria-disabled=true],[inert]");

  // ---- text ----
  const sizes = {}, weights = {}, seenPairs = new Set(), texts = []; let byEye = 0;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, e = n.parentElement;
    if (!n.textContent.trim() || e.closest("script,style,noscript,template,svg") || !shown(e)) continue;
    texts.push(n);
    const s = getComputedStyle(e), px = parseFloat(s.fontSize), w = +s.fontWeight;
    sizes[px] = (sizes[px] || 0) + 1; weights[w] = (weights[w] || 0) + 1;
    if (off(e)) continue;
    if (overImage(e)) { byEye++; continue; }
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
  if (Object.keys(sizes).length > 4) notes.push(`${Object.keys(sizes).length} font sizes in use: ${Object.keys(sizes).join(", ")}. Four is the usual limit in an app.`);
  if (Object.keys(weights).length > 2) notes.push(`${Object.keys(weights).length} font weights in use: ${Object.keys(weights).join(", ")}.`);

  // ---- controls ----
  const SEL = "button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=menuitem],[role=option],[tabindex]:not([tabindex='-1'])";
  const FIELD = "input:not([type=hidden],[type=submit],[type=button],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file],[type=image]),select,textarea";
  const controls = [...document.querySelectorAll(SEL)].filter(e => shown(e) || [...(e.labels || [])].some(shown));
  const byId = ids => (ids || "").split(/\s+/).map(i => document.getElementById(i)?.textContent || "").join(" ").trim();
  for (const e of controls) {
    const field = e.matches(FIELD), s = getComputedStyle(e);
    // size: a label extends the target of its input
    const rs = [e, ...(e.labels || [])].filter(shown).map(x => x.getBoundingClientRect());
    const best = field ? [e.getBoundingClientRect()] : rs;
    const W = Math.max(...best.map(r => r.right)) - Math.min(...best.map(r => r.left)), H = Math.max(...best.map(r => r.bottom)) - Math.min(...best.map(r => r.top));
    const inline = e.matches("a[href]") && s.display === "inline" && e.parentElement.textContent.trim() !== e.textContent.trim();
    const min = opts.touch ? 44 : 24;
    if (!inline && !off(e) && (W < min - .5 || H < min - .5)) add("target", e, `${Math.round(W)}x${Math.round(H)}, needs ${min}x${min}${opts.touch ? " on touch" : ""}`);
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
      const wrapped = e.parentElement && !edge.length && parseFloat(getComputedStyle(e.parentElement).borderTopWidth) > 0;
      if (r < 3 && !wrapped) add("border", e, `the field's edge is ${r.toFixed(2)} against what is around it, needs 3`);
    }
  }

  // ---- focus ----
  const still = document.head.appendChild(Object.assign(document.createElement("style"), { textContent: "*,*::before,*::after{transition:none!important;animation:none!important}" }));
  const before = document.activeElement, sx = scrollX, sy = scrollY;
  const look = e => [e, e.parentElement, ...(e.labels || []), e.nextElementSibling].filter(Boolean).map(x => { const s = getComputedStyle(x); return { o: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && rgba(s.outlineColor)[3] > 0 ? s.outlineStyle + s.outlineWidth + s.outlineColor : "", sh: s.boxShadow, rest: s.borderColor + s.borderWidth + s.backgroundColor + s.color + s.textDecorationLine }; });
  let shadowOnly = 0;
  for (const e of controls.filter(e => !off(e) && e.tabIndex >= 0).slice(0, 300)) {
    document.activeElement?.blur?.(); const a = look(e);
    e.focus({ preventScroll: true, focusVisible: true }); if (document.activeElement !== e) continue;
    const b = look(e), d = k => b.some((x, i) => x[k] !== a[i]?.[k]);
    if (!d("o") && !d("sh") && !d("rest")) add("focus", e, "nothing changes when it gets focus");
    else if (!d("o") && d("sh") && !d("rest")) shadowOnly++;
    const s = getComputedStyle(e);
    if (d("o") && s.outlineStyle !== "auto" && s.outlineStyle !== "none" && !overImage(e.parentElement)) {
      const g = seen(e.parentElement), r = ratio(mix(rgba(s.outlineColor), g, rgba(s.outlineColor)[3]), g);
      if (r < 3) add("focus", e, `focus ring is ${r.toFixed(2)} against its background, needs 3`);
    }
  }
  document.activeElement?.blur?.(); before?.focus?.({ preventScroll: true }); still.remove(); scrollTo(sx, sy);
  if (shadowOnly) add("focus", null, `${shadowOnly} control(s) show focus only with a shadow, which high-contrast mode removes. Use outline.`);

  // ---- clickable things that are not controls ----
  const fake = [...document.querySelectorAll("body *")].filter(e => !e.closest(SEL) && !e.closest("label") && shown(e) &&
    (e.hasAttribute("onclick") || (getComputedStyle(e).cursor === "pointer" && getComputedStyle(e.parentElement).cursor !== "pointer")));
  for (const e of fake.slice(0, 20)) add("semantics", e, "looks clickable but is not a button or link");
  if (!controls.length && texts.length) add("semantics", null, "no real buttons, links or fields. Fine for a picture of a UI, not for a working one");
  for (const i of document.querySelectorAll("img:not([alt])")) if (shown(i)) add("name", i, "image has no alt attribute");

  // ---- layout ----
  const root = document.scrollingElement;
  if (root.scrollWidth > innerWidth + 1) add("layout", null, `page is ${root.scrollWidth}px wide in a ${innerWidth}px window: it scrolls sideways`);
  const scrollers = [root, ...[...document.querySelectorAll("body *")].filter(e => e.scrollHeight > e.clientHeight + 1 && /auto|scroll|hidden/.test(getComputedStyle(e).overflowY) && e.clientHeight > 120)];
  const hidden = new Set();
  for (const sc of scrollers) {
    const old = sc.scrollTop; sc.scrollTo({ top: 1e7, behavior: "instant" });
    if (sc !== root) sc.scrollIntoView({ block: "center", behavior: "instant" });
    for (const n of texts) {
      const e = n.parentElement; if (!sc.contains(e) || hidden.has(e)) continue;
      const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      const top = document.elementFromPoint(x, y); if (!top || top.contains(e) || e.contains(top)) continue;
      let o = top; while (o && !/fixed|absolute|sticky/.test(getComputedStyle(o).position)) o = o.parentElement;
      if (!o || o.contains(e) || o.matches("dialog,[role=dialog]")) continue;
      const v = sc === root ? { top: 0, height: innerHeight } : sc.getBoundingClientRect(), q = o.getBoundingClientRect();
      if (q.top + q.height / 2 > v.top + v.height / 2) { hidden.add(e); add("covered", e, `hidden behind ${where(o)} even when scrolled to the end`); }
    }
    sc.scrollTo({ top: old, behavior: "instant" });
  }
  scrollTo(sx, sy);
  return { checked: { texts: texts.length, controls: controls.length, width: innerWidth, touch: opts.touch }, problems, notes };
})();
