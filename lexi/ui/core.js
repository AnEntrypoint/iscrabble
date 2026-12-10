import { N, VALUES } from "../rules.js";
import { load } from "../dict.js";
export const U = {
  BOT: null,
  SND: null,
  ART: {},
  TXT: null,
  DEF: null,
  seen: new Set,
  T: 0,
  page: "title",
  pageAt: 0,
  G: null,
  toast: null,
  fx: [],
  fxId: 0,
  picker: null,
  overlay: null,
  swapSel: new Set,
  level: "normal",
  mode: "solo",
  stats: { games: 0, wins: 0, best: 0, bestWord: "", bestWordScore: 0, high: 0, bingos: 0 },
  muted: false,
  drag: null,
  KB: null,
  lastLoad: 0,
  prefs: null,
  _ic: new Map,
  saved: null
};
export const PREFS0 = {
  motion: "full",
  coach: "miss",
  big: false,
  music: true,
  sfx: true,
  volume: 0.8,
  coords: true,
  points: true,
  autoSort: false,
  confirmPass: true,
  fastPurl: false,
  hand: "right",
  contrast: false,
  tiles: "maple"
};
U.prefs = { ...PREFS0 };
load();
export const tryLoad = () => {
  if (!U.BOT)
    import("../bot.js").then((m) => U.BOT = m).catch(() => {});
  if (!U.SND)
    import("../sound.js").then((m) => {
      U.SND = m;
      applySound();
    }).catch(() => {});
  if (!U.ART.fontUI)
    import("../art.js").then((m) => U.ART = m.ART || m.default || {}).catch(() => {});
  if (!U.TXT)
    import("../content.js").then((m) => U.TXT = m).catch(() => {});
  if (!U.DEF)
    import("../define.js").then((m) => U.DEF = m).catch(() => {});
};
tryLoad();
export const S = (name, n) => {
  try {
    U.SND?.play?.(name, n);
  } catch {}
};
export function applySound() {
  const p = U.prefs || PREFS0, m = U.SND;
  if (!m)
    return;
  try {
    m.configure?.({ sfx: p.sfx ?? true, music: p.music ?? true, volume: Math.max(0, Math.min(1, +(p.volume ?? 0.8))) });
    m.setMuted?.(!!U.muted);
    m.music?.(!!(p.music ?? true));
  } catch {}
}
export const TK = {
  bg: "#0F1F1A",
  surface: "#162A23",
  surface2: "#1E362E",
  surface3: "#27443A",
  line: "rgba(255,255,255,0.10)",
  lineStrong: "rgba(255,255,255,0.18)",
  text: "#F2EEE4",
  text2: "#A7B5AE",
  text3: "#6C8077",
  accent: "#F2B33D",
  accentHover: "#F6C35F",
  accentPress: "#D99A22",
  onAccent: "#1E1606",
  success: "#3FB27F",
  error: "#E5534B",
  p0: "#F2B33D",
  p1: "#6CC3B4",
  board: "#2A4A3F",
  cell: "#DCD5C2",
  cellText: "#5E5545",
  tw: "#C4492F",
  twText: "#FFFFFF",
  dw: "#EFB8A4",
  dwText: "#6A2414",
  tl: "#2F6FA8",
  tlText: "#FFFFFF",
  dl: "#A9CBE6",
  dlText: "#173E60",
  star: "#EFB8A4",
  starInk: "#6A2414",
  tile: "#F1E3C2",
  tileEdge: "#CDB487",
  tileInk: "#2A1F12",
  tileVal: "#6E5C40",
  tilePending: "#FBEBC0",
  scrim: "rgba(5,12,10,0.62)"
};
export const TILESETS = {
  maple: { name: "Maple", sub: "Light maple, the classic", tile: "#F1E3C2", tileEdge: "#CDB487", tileInk: "#2A1F12", tileVal: "#6E5C40", tilePending: "#FBEBC0" },
  walnut: { name: "Walnut", sub: "Dark walnut, cream letters", sell: "tiles-walnut", tile: "#7B4A2B", tileEdge: "#4A2A16", tileInk: "#F7E8CF", tileVal: "#E2C59C", tilePending: "#97613C" },
  slate: { name: "Slate", sub: "Honed slate, chalk letters", sell: "tiles-slate", tile: "#414A4F", tileEdge: "#262C2F", tileInk: "#F2EFE8", tileVal: "#B8C2C6", tilePending: "#56626A" },
  ivory: { name: "Ivory", sub: "Bright ivory, deep green letters", sell: "tiles-ivory", tile: "#FAF6EC", tileEdge: "#D8D0BE", tileInk: "#123A2F", tileVal: "#56705F", tilePending: "#FFFFFF" }
};
export const TILE_IDS = ["maple", "walnut", "slate", "ivory"];
export const ownsThing = (thing) => {
  try {
    return Array.isArray(me?.owns) && me.owns.includes(thing);
  } catch {
    return false;
  }
};
export const countThing = (thing) => {
  try {
    let n = 0;
    for (const o of me?.owns || [])
      if (o === thing)
        n++;
    return n;
  } catch {
    return 0;
  }
};
export const hasTiles = (id) => !!TILESETS[id] && (!TILESETS[id].sell || ownsThing(TILESETS[id].sell));
export function applyTiles() {
  const id = hasTiles(U.prefs?.tiles) ? U.prefs.tiles : "maple";
  if (U._tilesOn === id)
    return;
  U._tilesOn = id;
  const t = TILESETS[id];
  for (const k of ["tile", "tileEdge", "tileInk", "tileVal", "tilePending"])
    TK[k] = t[k];
}
export function mySeatThing() {
  try {
    for (const s of having("lexi/net/seat"))
      if (s.player === me)
        return s;
  } catch {}
  return null;
}
export function extraHints() {
  const s = mySeatThing();
  return Math.max(0, countThing("hints10") * 10 - (s?.["lexi/net/seat"]?.hintsUsed | 0));
}
export function spendExtraHint() {
  const s = mySeatThing();
  if (s)
    s["lexi/net/seat"].hintsUsed += 1;
}
export const bigScale = () => U.prefs?.big ? 1.15 : 1;
const ty = (size, lh, w) => ({ get size() {
  return Math.round(size * bigScale());
}, get lh() {
  return Math.round(lh * bigScale());
}, w });
export const TY = {
  cap: ty(11, 14, 600),
  sm: ty(12, 16, 400),
  body: ty(14, 20, 400),
  md: ty(16, 22, 600),
  lg: ty(20, 26, 600),
  xl: ty(28, 34, 700),
  hero: ty(40, 44, 700)
};
export const SP = [0, 4, 8, 12, 16, 24, 32, 48];
export const RAD = { cell: 3, tile: 6, chip: 6, btn: 8, card: 12, sheet: 16 };
export const ELEV = "0 8px 24px rgba(0,0,0,0.35)";
export const DUR = { fast: 120, base: 180, slow: 250 };
export const EASE = "cubic-bezier(.2,.8,.2,1)";
const LH = { 11: 14, 12: 16, 14: 20, 16: 22, 20: 26, 28: 34, 40: 44, 32: 38 };
export const font = (size, weight = 400) => {
  const k = bigScale(), lh = LH[size] ?? Math.round(size * 1.35);
  return `font:${weight} ${Math.round(size * k)}px/${Math.round(lh * k)}px ${SANS()}; font-variant-numeric:tabular-nums;`;
};
export const hexA = (hex, a) => {
  const n = parseInt(String(hex).slice(1), 16);
  return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`;
};
const IC = {
  shuffle: '<path d="M3 7h3.5c2 0 3.2 1 4.3 2.8l2.4 4.4C14.3 16 15.5 17 17.5 17H21M3 17h3.5c1.4 0 2.4-.5 3.3-1.5M14.2 8.5c.9-1 1.9-1.5 3.3-1.5H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  sort: '<path d="M4 6h10M4 12h7M4 18h4M17 5v14M14 16l3 3 3-3"/>',
  swap: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
  recall: '<path d="M4 15l4 4 4-4M8 19V9a4 4 0 0 1 4-4h8"/>',
  undo: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
  hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  radar: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l5.5-5.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chevronLeft: '<path d="M15 5l-7 7 7 7"/>',
  chevronRight: '<path d="M9 5l7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  soundOff: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  bag: '<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".6"/><circle cx="4.5" cy="12" r=".6"/><circle cx="4.5" cy="18" r=".6"/>',
  zoomIn: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8 11h6M11 8v6"/>',
  zoomOut: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8 11h6"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  pass: '<path d="M4 12h13M13 7l5 5-5 5M21 5v14"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  play: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  chart: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>',
  keyboard: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
  person: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9.5 13h.01M14.5 13h.01M9.5 16h5"/>',
  chevronUp: '<path d="M6 15l6-6 6 6"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  motion: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  text: '<path d="M4 7V5h10v2M9 5v14M7 19h4M14 12v-1h6v1M17 11v8M16 19h2"/>',
  coach: '<path d="M4 20h16M7 16V10M12 16V5M17 16v-4"/>',
  volume: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5a6 6 0 0 1-4.6-2.2L3 16.2a1.5 1.5 0 0 1 2.3-2L8 16"/>',
  contrast: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
  grid: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'
};
const STAR_FILL = '<path fill="currentColor" stroke="none" d="M12 3.2l2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17l-5.38 2.85 1.03-6L3.3 9.6l6-.9z"/>';
export function icon(name, color = TK.text, size = 20, fill = false) {
  const k = name + color + (fill ? "#f" : "");
  let u = U._ic.get(k);
  if (!u) {
    const body = fill && name === "star" ? STAR_FILL : IC[name] || IC.info;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" color="${color}" stroke="${color}" stroke-width="${fill ? 2.25 : 1.75}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    u = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    U._ic.set(k, u);
  }
  return u;
}
export const card = `background:${TK.surface}; border:1px solid ${TK.line}; border-radius:${RAD.card}px;`;
export const sheet = `background:${TK.surface}; border:1px solid ${TK.line}; border-radius:${RAD.sheet}px ${RAD.sheet}px 0 0; box-shadow:${ELEV};`;
export const chip = `height:24px; padding:0 8px; display:flex; align-items:center; border-radius:${RAD.chip}px; background:${TK.surface2}; color:${TK.text};`;
export const scrim = `position:absolute; left:0; top:0; width:100%; height:100%; background:${TK.scrim};`;
export const C = {
  green: TK.surface2,
  deep: TK.bg,
  ink: TK.bg,
  cream: TK.text,
  gold: TK.accent,
  goldDeep: TK.accentPress,
  brown: TK.tileEdge,
  ice: TK.surface,
  red: TK.error
};
export const SERIF = () => U.ART.fontDisplay ? `'${U.ART.fontDisplay}', system-ui, sans-serif` : `system-ui, 'Segoe UI', sans-serif`;
export const SANS = () => U.ART.fontUI ? `'${U.ART.fontUI}', system-ui, sans-serif` : `system-ui, 'Segoe UI', sans-serif`;
export const r = Math.round;
export const pool = new Map;
export function B(key, style, text = "", press = false) {
  let b = pool.get(key);
  if (!b) {
    b = spawn(press ? { style, text, press: {} } : { style, text });
    pool.set(key, b);
  } else {
    if (b.style !== style)
      b.style = style;
    if (b.text !== text)
      b.text = text;
  }
  U.seen.add(key);
  return b;
}
export const hit = (b) => !!b?.press?.pressed;
export const go = (p) => {
  U.page = p;
  U.pageAt = U.T;
  S("menu");
};
storage.read("lexidome/stats").then((b) => {
  try {
    if (b && b.length)
      U.stats = { ...U.stats, ...JSON.parse(new TextDecoder().decode(b)) };
  } catch {}
});
storage.read("lexidome/prefs").then((b) => {
  try {
    if (b && b.length)
      U.prefs = { ...PREFS0, ...U.prefs, ...JSON.parse(new TextDecoder().decode(b)) };
  } catch {}
  applySound();
});
export const savePrefs = () => {
  U.prefs = { ...PREFS0, ...U.prefs };
  applySound();
  return storage.write("lexidome/prefs", new TextEncoder().encode(JSON.stringify(U.prefs)));
};
export const saveStats = () => storage.write("lexidome/stats", new TextEncoder().encode(JSON.stringify(U.stats)));
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export const today = () => {
  const d = new Date;
  return d.getUTCFullYear() * 1e4 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
};
export function say(text, bad = false) {
  U.toast = { text, bad, at: U.T };
}
export const RAIL = 48;
export function safe() {
  const cw = canvas.width, H = canvas.height, sa = U.fakeSafe || canvas.safeArea;
  if (!sa || !(sa[2] > 0) || !(sa[3] > 0))
    return { l: 0, t: 0, r: 0, b: 0 };
  const c = (v) => Math.max(0, Math.min(64, Math.round(v || 0)));
  return { l: c(sa[0]), t: c(sa[1]), r: c(cw - (sa[0] + sa[2])), b: c(H - (sa[1] + sa[3])) };
}
export function lay() {
  const s = safe();
  const L = lay0(canvas.width - s.l - s.r, canvas.height - s.t - s.b, s);
  if (s.l || s.t) {
    for (const k of ["hud", "strip", "tools", "rack", "act", "side"])
      if (L[k])
        L[k] = { ...L[k], x: L[k].x + s.l, y: L[k].y + s.t };
    L.bx += s.l;
    L.by += s.t;
    L.rx += s.l;
    L.ry += s.t;
    L.btnY += s.t;
  }
  L.railTop = canvas.height / 2 - 180;
  L.railBot = canvas.height / 2 + 190;
  L.W = canvas.width - RAIL;
  L.H = canvas.height;
  L.safe = s;
  return L;
}
function lay0(cw, H, s) {
  const st = 0, sb = 0;
  const railTop = canvas.height / 2 - 180 - s.t, railBot = canvas.height / 2 + 190 - s.t;
  const rc = (x, y, w, h) => ({ x: r(x), y: r(y), w: r(w), h: r(h) });
  if (cw / H < 0.8) {
    const hud = rc(4, 2 + st, cw - 8, 44);
    const by = hud.y + 46;
    let cell = Math.floor((cw - RAIL - 8) / N);
    if (by + Math.floor((cw - 8) / N) * N <= railTop)
      cell = Math.floor((cw - 8) / N);
    const board = cell * N, bx = 4;
    const act = rc(4, H - sb - 52, cw - 8, 48);
    const rt = Math.min(44, Math.floor((cw - 8 - 24) / 7));
    const rack = rc(4, act.y - 56, rt * 7 + 24, 52);
    const tools = rc(4, rack.y - 48, cw - RAIL - 8, 40);
    const strip = rc(4, by + board + 8, cw - RAIL - 8, Math.max(0, tools.y - 8 - (by + board + 8)));
    return {
      kind: "port",
      portrait: true,
      W: cw - RAIL,
      H,
      cell,
      board,
      bx,
      by,
      coords: false,
      gut: 0,
      hud,
      strip,
      tools,
      rack,
      rt,
      rgap: 4,
      act,
      side: null,
      railTop,
      railBot,
      fm: 0,
      rx: rack.x,
      ry: rack.y,
      btnY: act.y
    };
  }
  const phone = H < 500, pad = phone ? 4 : 8;
  let cell0 = Math.floor((H - 2 * pad) / N);
  let gut = cell0 < 40 ? 0 : H < 900 ? 14 : 16;
  let cell = Math.floor((H - 2 * pad - gut) / N);
  const avail = cw - RAIL - 8;
  while (cell > 12 && avail - (pad + gut + cell * N + 24) < 300)
    cell--;
  if (cell < 40)
    gut = 0;
  const board = cell * N;
  let sideW = avail - (pad + gut + board + 24);
  let off = 0;
  if (sideW > 480) {
    off = r((sideW - 480) / 2);
    sideW = 480;
  }
  const bx = off + pad + gut, by = pad + gut + Math.max(0, r((H - 2 * pad - gut - board) / 2));
  const side = rc(bx + board + 24, pad, sideW, H - 2 * pad);
  if (phone) {
    const hud = rc(side.x, pad, side.w, 44);
    const rt = Math.min(40, Math.floor((side.w - 100 - 24) / 7));
    const rack = rc(side.x, H - sb - 56, rt * 7 + 24, 52);
    const act = rc(rack.x + rack.w + 8, rack.y, side.x + side.w - (rack.x + rack.w + 8), 52);
    const tools = rc(side.x, H - sb - 104, side.w, 40);
    const strip = rc(side.x, hud.y + 52, side.w, Math.max(0, tools.y - 8 - (hud.y + 52)));
    return {
      kind: "land",
      portrait: false,
      W: cw - RAIL,
      H,
      cell,
      board,
      bx,
      by,
      coords: false,
      gut,
      hud,
      strip,
      tools,
      rack,
      rt,
      rgap: 4,
      act,
      side,
      railTop,
      railBot,
      fm: 0,
      rx: rack.x,
      ry: rack.y,
      btnY: act.y
    };
  }
  const big = H >= 900;
  const actH = big ? 48 : 44, rackH = big ? 68 : 56;
  const rt = Math.min(big ? 60 : 52, Math.floor((side.w - 24) / 7));
  const hud = rc(side.x, 8, side.w, 44);
  const act = rc(side.x, H - sb - 8 - actH, side.w, actH);
  const rack = rc(side.x, act.y - 12 - rackH, rt * 7 + 24, rackH);
  const tools = rc(side.x, rack.y - 48, side.w, 36);
  const strip = rc(side.x, hud.y + 52, side.w, Math.max(0, tools.y - 12 - (hud.y + 52)));
  return {
    kind: "desk",
    portrait: false,
    W: cw - RAIL,
    H,
    cell,
    board,
    bx,
    by,
    coords: cell >= 40,
    gut,
    hud,
    strip,
    tools,
    rack,
    rt,
    rgap: 4,
    act,
    side,
    railTop,
    railBot,
    fm: 0,
    rx: rack.x,
    ry: rack.y,
    btnY: act.y
  };
}
export const bg = () => `background:${TK.bg};`;
export const plate = card;
export const iceplate = card;
export const wood = () => `background:${TK.tile};`;
const KIND = { gold: "primary", plain: "secondary", ice: "secondary" };
export function btn(key, x, y, w, h, label, kind = "secondary", enabled = true, fs, iconName) {
  kind = KIND[kind] || kind;
  const f = fs || (h >= 40 ? 16 : 14);
  let look;
  if (kind === "primary")
    look = `background:${TK.accent}; color:${TK.onAccent}; border:1px solid ${TK.accent}; &:hover { background:${TK.accentHover} } &:active { background:${TK.accentPress}; transform:scale(.97) }`;
  else if (kind === "ghost" || kind === "icon")
    look = `background:transparent; color:${TK.text2}; border:1px solid transparent; &:hover { background:${TK.surface2}; color:${TK.text} } &:active { background:${TK.surface3}; transform:scale(.97) }`;
  else if (kind === "danger")
    look = `background:transparent; color:${TK.error}; border:1px solid ${TK.error}; &:hover { background:rgba(229,83,75,.12) } &:active { transform:scale(.97) }`;
  else if (kind === "armed")
    look = `background:${TK.error}; color:#fff; border:1px solid ${TK.error}; &:active { transform:scale(.97) }`;
  else
    look = `background:${TK.surface2}; color:${TK.text}; border:1px solid ${TK.line}; &:hover { background:${TK.surface3}; border-color:${TK.lineStrong} } &:active { background:${TK.surface3}; transform:scale(.97) }`;
  const ic = iconName ? icon(iconName, kind === "primary" ? TK.onAccent : kind === "danger" ? TK.error : TK.text) : "";
  let icStyle = "";
  if (ic && kind === "icon" && label && h >= 44)
    icStyle = `background-image:${ic}; background-repeat:no-repeat; background-position:center 5px; background-size:20px; align-items:flex-end; padding-bottom:4px; font-size:11px; line-height:14px; font-weight:600;`;
  else if (ic && (kind === "icon" || !label)) {
    icStyle = `background-image:${ic}; background-repeat:no-repeat; background-position:center; background-size:20px;`;
    label = "";
  } else if (ic)
    icStyle = `background-image:${ic}; background-repeat:no-repeat; background-position:12px center; background-size:18px; padding-left:${r(Math.min(36, w * 0.25))}px;`;
  const z = /^(mi\d|kx|pkx|swapgo|bagx)$/.test(key) ? 43 : 20;
  return B(key, `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${r(w)}px; height:${r(h)}px; display:flex; align-items:center; justify-content:center; border-radius:${RAD.btn}px; ${font(f, 600)} white-space:nowrap; overflow:hidden; cursor:pointer; user-select:none; transition: background ${DUR.fast}ms ${EASE}, transform ${DUR.fast}ms ${EASE}; z-index:${z}; ${enabled ? "" : "opacity:.38; pointer-events:none;"} ${look} ${icStyle}`, label, true);
}
export function tile(key, x, y, s, l, blank, extra = "", z = 10, press = false, state = "rack") {
  const v = blank ? "" : String(VALUES[l] ?? "");
  const ghost = state === "ghost";
  const ring = state === "ok" ? `inset 0 0 0 2px ${TK.success},` : state === "bad" ? `inset 0 0 0 2px ${TK.error},` : state === "last0" ? `inset 0 0 0 2px ${TK.p0},` : state === "last1" ? `inset 0 0 0 2px ${TK.p1},` : blank ? `inset 0 0 0 1px ${TK.tileEdge},` : "";
  const face = ghost ? `background:rgba(63,178,127,.25); border:1px dashed ${TK.success}; color:${TK.success};` : `background:${state === "pending" || state === "ok" || state === "bad" ? TK.tilePending : TK.tile}; color:${TK.tileInk}; border-bottom:1px solid ${TK.tileEdge}; box-shadow:${ring} inset 0 -2px 0 rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.55);`;
  const rad = Math.max(3, r(s * 0.12));
  const t = B(key, `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${r(s)}px; height:${r(s)}px; ${face} border-radius:${rad}px; display:flex; align-items:center; justify-content:center; padding-bottom:${r(s * 0.04)}px; font:600 ${r(s * 0.58)}px/1 ${SERIF()}; ${blank ? "font-style:italic;" : ""} z-index:${z}; ${press ? "cursor:pointer;" : "pointer-events:none;"} ${extra}`, l === "?" ? "" : blank ? String(l).toLowerCase() : l, press);
  if (v && l !== "?" && !ghost && s >= 16)
    B(key + "v", `position:absolute; left:${r(x + s * 0.6)}px; top:${r(y + s * 0.64)}px; width:${r(s * 0.32)}px; text-align:right; font:600 ${r(Math.max(7, s * 0.24))}px/1 ${SANS()}; color:${TK.tileVal}; pointer-events:none; z-index:${z + 1}; ${extra.includes("transform") ? extra.match(/transform:[^;]*;/)?.[0] || "" : ""} ${extra.includes("animation") ? extra.match(/animation:[^;]*;/)?.[0] || "" : ""} ${extra.includes("opacity") ? extra.match(/opacity:[^;]*;/)?.[0] || "" : ""}`, v);
  return t;
}
export function plateText(key, x, y, w, h, text, style = "") {
  return B(key, `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${r(w)}px; height:${r(h)}px; ${style}`, text);
}
export const LETTERS = "abcdefghijklmnopqrstuvwxyz";
export const pick = (a) => Array.isArray(a) && a.length ? a[Math.floor(Math.random() * a.length)] : "";
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
