/* UI audit. Run it with audit.py, or paste it into a browser console on the page.
   Measures text contrast, target size, names, labels, focus, input borders, type sizes,
   covered or cut-off content, and sideways scrolling. It only finds what can be measured.
   Looks inside web components (open shadow roots) and frames of the same site, and says
   what it could not look into.
   Options, set before it runs: window.__uxAudit = { touch: true, within: "#phone", fits: ".row", long: true } */
(function audit(inFrame) {
  const opts = Object.assign({ touch: innerWidth <= 600 || matchMedia("(pointer: coarse)").matches }, inFrame || window.__uxAudit);

  // ---- walking the page as it is drawn: through shadow roots and slots ----
  const host = e => e.getRootNode().host || null;
  const up = e => e.assignedSlot || e.parentElement || host(e);
  const inside = (a, b) => { for (let e = b; e; e = up(e)) if (e === a) return true; return false; }; // is b in a
  const near = (e, s) => { for (; e; e = host(e)) { const m = e.closest(s); if (m) return m; } return null; };
  const deep = root => [...root.querySelectorAll("*")].flatMap(e => e.shadowRoot ? [e, ...deep(e.shadowRoot)] : [e]);
  const hit = (x, y) => { let e = document.elementFromPoint(x, y); while (e?.shadowRoot) { const i = e.shadowRoot.elementFromPoint(x, y); if (!i || i === e || !e.shadowRoot.contains(i)) break; e = i; } return e; };
  const hits = (x, y, root = document) => root.elementsFromPoint(x, y).filter(e => root.contains(e)).flatMap(e => e.shadowRoot ? [...hits(x, y, e.shadowRoot), e] : [e]);
  const focused = () => { let e = document.activeElement; while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement; return e; };

  const area = opts.within ? document.querySelector(opts.within) || deep(document.body).find(e => e.matches(opts.within)) : document.body;
  if (!area) throw new Error(`nothing matches ${opts.within}`);
  const every = [...(area.shadowRoot ? deep(area.shadowRoot) : []), ...deep(area)], roots = [area, ...[area, ...every].map(e => e.shadowRoot).filter(Boolean)];
  const problems = [], notes = [], all = s => s === "*" ? every : every.filter(e => e.matches(s));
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

  const holder = n => n.parentElement || n.getRootNode().host; // the element a piece of text belongs to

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
    const chain = []; for (let e = el; e; e = up(e)) chain.unshift(getComputedStyle(e));
    const draw = (i, back) => {
      const s = chain[i], bg = rgba(s.backgroundColor); let c = mix(bg, back, bg[3]);
      if (i < chain.length - 1) c = draw(i + 1, c); else if (ink) c = mix(ink, c, ink[3]);
      return mix(c, back, +s.opacity);
    };
    return draw(0, scheme);
  };
  const scheme = getComputedStyle(document.documentElement).colorScheme.includes("dark") && matchMedia("(prefers-color-scheme: dark)").matches ? [18, 18, 18] : [255, 255, 255];
  const overImage = el => { for (let e = el; e; e = up(e)) { const s = getComputedStyle(e); if (s.backgroundImage !== "none") return true; if (rgba(s.backgroundColor)[3] === 1) return false; } return false; };

  // A shape drawn behind the text that is not one of its parents: a sliding marker, or ::before and ::after.
  const pseudo = (e, which, x, y) => {
    const s = getComputedStyle(e, which); if (s.content === "none" || s.content === "normal" || !/absolute|fixed/.test(s.position) || +s.opacity === 0) return null;
    const c = rgba(s.backgroundColor), box = [e, ...(function* () { for (let p = up(e); p; p = up(p)) yield p; })()].find(p => { const q = getComputedStyle(p); return q.position !== "static" || q.transform !== "none"; }) || document.documentElement;
    const b = box.getBoundingClientRect(), t = s.transform === "none" ? { e: 0, f: 0 } : new DOMMatrix(s.transform), L = b.left + box.clientLeft + parseFloat(s.left) + t.e, T = b.top + box.clientTop + parseFloat(s.top) + t.f;
    return c[3] && x >= L && x <= L + parseFloat(s.width) && y >= T && y <= T + parseFloat(s.height) ? [...c.slice(0, 3), c[3] * s.opacity] : null;
  };
  const backdrop = (n, e) => {
    const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const list = hits(x, y), at = list.indexOf(e); if (at < 0) return null;
    const layers = []; let odd = false;
    for (const h of list.slice(at)) {
      const mine = inside(h, e);
      for (const w of ["::after", "::before"]) { const c = pseudo(h, w, x, y); if (c) { layers.push(c); odd = true; } }
      const s = getComputedStyle(h), c = rgba(s.backgroundColor);
      if (c[3]) { layers.push([...c.slice(0, 3), c[3] * (mine ? 1 : s.opacity)]); if (!mine) odd = true; }
      if (layers.length && layers[layers.length - 1][3] === 1) break;
    }
    return odd ? layers.reduceRight((back, c) => mix(c, back, c[3]), scheme) : null;
  };

  // A picture, video or drawing that sits under the text without being its parent.
  const overPicture = n => {
    const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(), e = holder(n);
    for (const x of hits(r.left + r.width / 2, r.top + r.height / 2)) {
      if (x === e || inside(e, x)) continue;
      if (x.closest("img,svg,video,canvas,picture")) return !x.closest("svg")?.contains(e);
      if (rgba(getComputedStyle(x).backgroundColor)[3] === 1) return false;
    }
    return false;
  };

  const shown = e => {
    if (!e.checkVisibility || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1;
  };
  const off = e => near(e, ":disabled,[aria-disabled=true],[inert]");

  // ---- longer words, as in Hungarian or German: every word grows by about 40% ----
  const CTRL = "button,a[href],summary,th,[role=button],[role=link],[role=tab],[role=menuitem],[role=option]";
  const rows = e => { const g = document.createRange(); g.selectNodeContents(e); const l = []; for (const q of g.getClientRects()) if (q.width > 1 && !l.some(t => Math.abs(t - q.bottom) < q.height * .6)) l.push(q.bottom); return l.length; };
  if (opts.long) {
    const tight = all(CTRL).filter(e => shown(e) && /\p{L}/u.test(e.textContent)).map(e => [e, rows(e), where(e)]), longest = [];
    for (const root of roots) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (!w.currentNode.parentElement?.closest("script,style,noscript,template,textarea,code,pre,[translate=no]")) longest.push(w.currentNode); }
    for (const n of longest) n.textContent = n.textContent.replace(/\p{L}{2,}/gu, t => t + t.slice(-Math.ceil(t.length * .4)).toLowerCase());
    for (const [e, before, name] of tight) {
      const now = rows(e), q = e.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect(), s = getComputedStyle(e);
      const out = t.right > q.right + 1 || t.left < q.left - 1 || t.bottom > q.bottom + 1;
      const what = out && s.textOverflow !== "ellipsis" ? "runs out of its box" : now > before && before === 1 ? `wraps onto ${now} lines` : "";
      if (what) { add("long words", e, `${what} when words are 40% longer`); problems[problems.length - 1].where = name; }
    }
  }

  // ---- text ----
  const sizes = {}, weights = {}, seenPairs = new Set(), texts = []; let byEye = 0;
  const words = roots.flatMap(root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out = []; while (w.nextNode()) out.push(w.currentNode); return out; });
  // shapes with pointer-events: none would be skipped when looking for what is under a text
  const hitAll = [document.head, ...roots.filter(x => x !== area)].map(x => x.appendChild(Object.assign(document.createElement("style"), { textContent: "*{pointer-events:auto!important}" })));
  for (const n of words) {
    const e = holder(n);
    if (!n.textContent.trim() || e.closest("script,style,noscript,template,svg") || !shown(e)) continue;
    texts.push(n);
    const s = getComputedStyle(e), px = parseFloat(s.fontSize), w = +s.fontWeight;
    sizes[px] = (sizes[px] || 0) + 1; weights[w] = (weights[w] || 0) + 1;
    if (off(e) || !/[\p{L}\p{N}]/u.test(n.textContent)) continue;
    if (overImage(e) || overPicture(n)) { byEye++; continue; }
    check(e, rgba(s.color), px, w, "", backdrop(n, e));
  }
  hitAll.forEach(x => x.remove());
  function check(e, ink, px, w, label, back) {
    let fade = 1; if (back) for (let x = e; x; x = up(x)) fade *= getComputedStyle(x).opacity;
    const a = back ? mix(ink, back, ink[3] * fade) : seen(e, ink), b = back || seen(e), need = px >= 24 || (px >= 18.66 && w >= 700) ? 3 : 4.5, r = ratio(a, b);
    const key = hex(a) + hex(b) + need + label;
    if (r < need && !seenPairs.has(key)) { seenPairs.add(key); add("contrast", e, `${label}${hex(a)} on ${hex(b)} is ${r.toFixed(2)}, needs ${need}`); }
  }
  if (byEye) notes.push(`${byEye} text item(s) sit on an image or gradient: check their contrast by eye.`);
  // A font that did not load: everything below was measured in its stand-in.
  const pen = document.createElement("canvas").getContext("2d"), wide = f => { pen.font = f; return pen.measureText("mmwwiill 0123 Qg").width; };
  const system = /^(-apple-system|blinkmacsystemfont|system-ui|ui-.*|segoe ui|roboto|helvetica.*|arial|serif|sans-serif|monospace|sf .*|inherit)$/i;
  const faces = new Map(texts.map(n => getComputedStyle(holder(n))).map(s => [s.fontFamily.split(",")[0].trim().replace(/^["']|["']$/g, ""), s.fontWeight]));
  const missing = [...faces].filter(([f, w]) => f && !system.test(f) && ["serif", "monospace"].every(g => wide(`${w} 40px "${f}", ${g}`) === wide(`${w} 40px ${g}`))).map(([f]) => f);
  if (missing.length) notes.unshift(`${missing.join(", ")} did not load, so this was measured in a stand-in font. Line breaks, widths and what fits can be different with the real one: don't trust "layout", "cut off" or --fits until it loads.`);
  const small = Object.keys(sizes).map(Number).filter(v => v < 12);
  if (small.length) add("type", null, `text smaller than 12px: ${small.join(", ")}`);
  const scale = Object.keys(sizes).map(Number).sort((a, b) => a - b), top = scale[scale.length - 1];
  const figure = scale.length > 1 && top >= 1.5 * scale[scale.length - 2] && sizes[top] <= 2; // one large answer is allowed on top of the four
  if (scale.length - figure > 4) notes.push(`${scale.length} font sizes in use: ${scale.join(", ")}. The limit in an app is four${figure ? ", plus the large figure" : ""}.`);
  if (Object.keys(weights).length > 2) notes.push(`${Object.keys(weights).length} font weights in use: ${Object.keys(weights).join(", ")}.`);

  // ---- controls ----
  const SEL = "button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=menuitem],[role=option],[tabindex]:not([tabindex='-1'])";
  const FIELD = "input:not([type=hidden],[type=submit],[type=button],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file],[type=image]),select,textarea";
  const controls = all(SEL).filter(e => shown(e) || [...(e.labels || [])].some(shown));
  const byId = (ids, root) => (ids || "").split(/\s+/).map(i => root.getElementById?.(i)?.textContent || "").join(" ").trim();
  // How far a tap still lands on the control: padding drawn with ::before or ::after counts, and a neighbour on top of it doesn't.
  const reach = (e, min) => {
    e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const lands = (a, b) => { const t = hit(a, b); return !!t && (inside(e, t) || [...(e.labels || [])].some(l => inside(l, t))); };
    const go = (dx, dy) => { let n = 0; while (n < min && lands(x + dx * (n + .5), y + dy * (n + .5))) n++; return n; };
    return lands(x, y) ? [go(1, 0) + go(-1, 0), go(0, 1) + go(0, -1)] : [0, 0];
  };
  const startX = scrollX, startY = scrollY;
  for (const e of controls) {
    const field = e.matches(FIELD), s = getComputedStyle(e);
    // size: a label extends the target of its input
    const rs = [e, ...(e.labels || [])].filter(shown).map(x => x.getBoundingClientRect());
    const best = field ? [e.getBoundingClientRect()] : rs;
    let W = Math.max(...best.map(r => r.right)) - Math.min(...best.map(r => r.left)), H = Math.max(...best.map(r => r.bottom)) - Math.min(...best.map(r => r.top));
    const inline = e.matches("a[href]") && s.display === "inline" && up(e).textContent.trim() !== e.textContent.trim();
    const min = opts.touch ? 44 : 24;
    const away = best.every(r => r.bottom + scrollY <= 0 || r.right + scrollX <= 0); // a skip link, waiting off screen
    if (!field && !inline && !away && !off(e) && (W < min - .5 || H < min - .5)) { const [w, h] = reach(e, min); if (w > W + 2) W = w; if (h > H + 2) H = h; }
    if (!inline && !away && !off(e) && (W < min - .5 || H < min - .5)) add("target", e, `${Math.round(W)}x${Math.round(H)}, needs ${min}x${min}${opts.touch ? " on touch" : ""}`);
    // name
    const given = e.getAttribute("aria-label")?.trim() || byId(e.getAttribute("aria-labelledby"), e.getRootNode()) || [...(e.labels || [])].map(l => l.textContent).join(" ").trim() || e.title?.trim();
    const own = e.matches("input,select,textarea") ? (e.matches("[type=submit],[type=button],[type=reset]") ? e.value || e.type : e.matches("[type=image]") ? e.alt : "") : e.textContent.trim() || [...e.querySelectorAll("img[alt],[aria-label],svg title")].map(x => x.alt || x.getAttribute("aria-label") || x.textContent).join("").trim();
    if (!given && !own) add("name", e, e.placeholder ? "only a placeholder, no label" : "no accessible name");
    if (!field) continue;
    if (e.placeholder && !e.value && !off(e) && !overImage(e)) check(e, rgba(getComputedStyle(e, "::placeholder").color), parseFloat(s.fontSize), 400, "placeholder ");
    if (opts.touch && parseFloat(s.fontSize) < 16) add("type", e, `${s.fontSize} field: iOS zooms the page below 16px`);
    if (!off(e) && !overImage(up(e))) {
      const out = seen(up(e)), fill = ratio(seen(e), out);
      const edge = ["Top", "Right", "Bottom", "Left"].filter(k => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== "none").map(k => ratio(mix(rgba(s[`border${k}Color`]), out, rgba(s[`border${k}Color`])[3]), out));
      const r = Math.max(fill, ...edge);
      const ps = getComputedStyle(up(e)), wrapped = !edge.length && ["Top", "Bottom"].some(k => parseFloat(ps[`border${k}Width`]) > 0);
      const page = e.tagName === "TEXTAREA" && !edge.length && e.clientHeight >= 150; // a writing surface, as in a mail app
      if (r < 3 && page) notes.push(`${where(e)} has no edge. Fine if it fills a sheet people write on, not inside a form.`);
      else if (r < 3 && !wrapped) add("border", e, `the field's edge is ${r.toFixed(2)} against what is around it, needs 3`);
    }
  }

  // ---- focus ----
  scrollTo(startX, startY);
  const still = [document.head, ...roots.filter(x => x !== area)].map(x => x.appendChild(Object.assign(document.createElement("style"), { textContent: "*,*::before,*::after{transition:none!important;animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important}" })));
  const before = focused(), sx = scrollX, sy = scrollY;
  const styles = e => [...[e, up(e), ...(e.labels || []), e.nextElementSibling, ...[...e.querySelectorAll("*")].slice(0, 30)].filter(Boolean).map(x => getComputedStyle(x)), getComputedStyle(e, "::before"), getComputedStyle(e, "::after")];
  const look = e => styles(e).map(s => { return { o: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && rgba(s.outlineColor)[3] > 0 ? s.outlineStyle + s.outlineWidth + s.outlineColor : "", sh: s.boxShadow, rest: s.borderColor + s.borderWidth + s.backgroundColor + s.color + s.textDecorationLine }; });
  let shadowOnly = 0;
  for (const e of controls.filter(e => !off(e) && e.tabIndex >= 0).slice(0, 300)) {
    focused()?.blur?.(); const a = look(e);
    e.focus({ preventScroll: true, focusVisible: true }); if (focused() !== e) continue;
    const b = look(e), d = k => b.some((x, i) => x[k] !== a[i]?.[k]);
    if (!d("o") && !d("sh") && !d("rest")) add("focus", e, "nothing changes when it gets focus");
    const s = getComputedStyle(e);
    // a transparent outline is invisible here but drawn in high-contrast mode
    if (!d("o") && d("sh") && !d("rest") && (s.outlineStyle === "none" || !parseFloat(s.outlineWidth))) shadowOnly++;
    if (d("o") && s.outlineStyle !== "auto" && s.outlineStyle !== "none" && !overImage(up(e))) {
      const g = seen(up(e)), r = ratio(mix(rgba(s.outlineColor), g, rgba(s.outlineColor)[3]), g);
      if (r < 3) add("focus", e, `focus ring is ${r.toFixed(2)} against its background, needs 3`);
    }
  }
  focused()?.blur?.(); before?.focus?.({ preventScroll: true }); still.forEach(x => x.remove()); scrollTo(sx, sy);
  if (shadowOnly) add("focus", null, `${shadowOnly} control(s) show focus only with a shadow, which high-contrast mode removes. Use outline.`);

  // ---- clickable things that are not controls ----
  const fake = all("*").filter(e => !near(e, SEL) && !near(e, "label") && shown(e) &&
    (e.hasAttribute("onclick") || (getComputedStyle(e).cursor === "pointer" && getComputedStyle(up(e)).cursor !== "pointer")));
  for (const e of fake.slice(0, 20)) add("semantics", e, "looks clickable but is not a button or link");
  if (!inFrame && !controls.length && texts.length) add("semantics", null, "no real buttons, links or fields. Fine for a picture of a UI, not for a working one");
  for (const i of all("img:not([alt])")) if (shown(i)) add("name", i, "image has no alt attribute");

  // ---- layout ----
  const root = document.scrollingElement;
  if (opts.touch && !inFrame && !opts.within && !document.querySelector("meta[name=viewport]")) add("layout", null, "no viewport meta tag, so phones show a shrunken desktop page");
  if (root.scrollWidth > innerWidth + 1) add("layout", null, `page is ${root.scrollWidth}px wide in a ${innerWidth}px window: it scrolls sideways`);
  const scrollers = [root, ...all("*").filter(e => e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > 120)];
  const hidden = new Set(); let toast = false;
  for (const sc of scrollers) {
    const old = sc.scrollTop; sc.scrollTo({ top: 1e7, behavior: "instant" });
    if (sc !== root) sc.scrollIntoView({ block: "center", behavior: "instant" });
    for (const n of texts) {
      const e = holder(n); if (!inside(sc, e) || hidden.has(e)) continue;
      const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      const top = hit(x, y); if (!top || inside(top, e) || inside(e, top)) continue;
      let o = top; while (o && !/fixed|absolute|sticky/.test(getComputedStyle(o).position)) o = up(o);
      if (!o || inside(o, e) || near(o, "dialog,[popover],[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[role=tooltip]")) continue;
      if (near(o, "[role=status],[role=alert],[aria-live]")) { hidden.add(e); if (!toast) notes.push(`a message covers ${where(e)} while it shows. Check that it never sits on a control people need next.`); toast = true; continue; }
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
      c = s.position === "absolute" ? c.offsetParent : up(c);
      if (c && c !== document.body && c !== document.documentElement && getComputedStyle(c).overflow !== "visible") out.push(c);
    }
    return out;
  };
  const pageClips = ax => [document.documentElement, document.body].some(x => clips(getComputedStyle(x), ax));
  let ellipsis = 0; const cut = new Set();
  for (const n of texts) {
    const e = holder(n); if (cut.has(e) || hidden.has(e) || near(e, "[aria-hidden=true],[inert]")) continue;
    const g = document.createRange(); g.selectNodeContents(n); let r = g.getBoundingClientRect(), by = null, skip = false;
    for (let x = e; x && x !== document.body; x = up(x)) if (getComputedStyle(x).transform !== "none") skip = true; // carousels, drawers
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
  const caps = new Set(texts.map(holder).filter(e => { const s = getComputedStyle(e), t = e.textContent.trim(); return parseFloat(s.fontSize) <= 13 && t.length > 3 && (s.textTransform === "uppercase" || (t === t.toUpperCase() && /\p{L}{4}/u.test(t))); }));
  if (caps.size >= 4) notes.push(`${caps.size} small labels in capitals. Most of them can usually go, or become normal text.`);
  const grads = vis.filter(e => /gradient/.test(cs.get(e).backgroundImage));
  if (grads.length >= 4) notes.push(`${grads.length} gradients. Keep the ones that mean something.`);
  const boxed = e => { const s = cs.get(e) || getComputedStyle(e); return ["Top", "Right", "Bottom", "Left"].every(k => parseFloat(s[`border${k}Width`]) > 0 && rgba(s[`border${k}Color`])[3] > 0); };
  const nested = vis.filter(e => { if (e.matches(SEL) || !boxed(e)) return false; for (let x = up(e); x && x !== document.documentElement; x = up(x)) if (boxed(x)) return true; return false; });
  if (nested.length >= 3) notes.push(`${nested.length} bordered boxes sit inside other bordered boxes. Try spacing and alignment instead.`);
  const stock = new Set("#6366f1 #4f46e5 #818cf8 #8b5cf6 #7c3aed #a78bfa #a855f7 #9333ea #3b82f6 #2563eb".split(" "));
  const used = new Set(vis.flatMap(e => [cs.get(e).backgroundColor, cs.get(e).color]).map(c => hex(rgba(c))).filter(c => stock.has(c)));
  if (used.size) notes.push(`${[...used].join(", ")}: the blue or purple that generated pages start from. Keep it only if the product gives a reason.`);

  for (const p of problems) if (p.count) { p.where += ` and ${p.count - 1} more`; }

  // ---- places this cannot see, or has to go into ----
  let nText = texts.length, nControls = controls.length, away = 0;
  for (const f of all("iframe,frame,object,embed").filter(shown)) {
    let r; try { r = f.contentDocument && f.contentWindow.eval(`(${audit})(${JSON.stringify({ touch: opts.touch, long: opts.long })})`); } catch { }
    if (!r) { away++; continue; }
    nText += r.checked.texts; nControls += r.checked.controls;
    const at = "in " + where(f) + ", ";
    problems.push(...r.problems.map(p => ({ ...p, where: at + p.where }))); notes.push(...r.notes.map(n => at + n));
  }
  const blind = [];
  if (away) blind.push(`${away} frame(s) could not be opened from here. Run the audit on the address inside instead.`);
  const closed = all("*").filter(e => e.localName.includes("-") && !e.shadowRoot && !e.childNodes.length && customElements.get(e.localName) && shown(e));
  if (closed.length) blind.push(`${[...new Set(closed.map(e => `<${e.localName}>`))].join(", ")} keeps its contents closed, so nothing inside was measured. Check it by eye.`);
  const canvases = all("canvas").filter(e => shown(e) && e.getBoundingClientRect().width > 200).length;
  if (canvases) blind.push(`${canvases} large canvas: text and buttons drawn in it were not measured.`);
  if (!inFrame && !nText && !nControls) add("empty", null, "found no text and no controls, so nothing was measured. This is not a pass");
  return { fits, checked: { texts: nText, controls: nControls, width: innerWidth, touch: opts.touch }, problems, notes, blind };
})();
