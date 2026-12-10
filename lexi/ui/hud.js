import { COUNTS, draw as drawTiles } from "../rules.js";
import { ready, isWord } from "../dict.js";
import * as K from "./core.js";
import * as GM from "./game.js";
const { U, B, S, r, pool, go } = K;
const TK0 = {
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
  scrim: "rgba(5,12,10,0.62)"
};
const tk = { ...TK0, ...K.TK || {} };
const RAIL = K.RAIL || 48;
const ELEV = () => K.ELEV || "0 8px 24px rgba(0,0,0,0.35)";
const EASE = () => K.EASE || "cubic-bezier(.2,.8,.2,1)";
const calm = () => U.prefs?.motion === "reduced";
function sync() {
  U.prefs ??= { motion: "full", coach: "miss", big: false };
}
const LH = { 11: 14, 12: 16, 13: 18, 14: 20, 16: 22, 18: 24, 20: 26, 22: 28, 28: 34 };
const fz = (n) => U.prefs?.big && n >= 12 && n <= 16 ? n + 2 : n;
const F = (n, w = 400) => {
  const s = fz(n);
  return `font:${w} ${s}px/${LH[s] || r(s * 1.35)}px ${K.SANS()}; font-variant-numeric:tabular-nums;`;
};
const ALIAS = { sortAZ: "sort", sfx: "soundOff", takeback: "undo" };
const PATHS = {
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01",
  grid: "M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16",
  points: "M5 4h14v16H5zM9 9l3 6 3-6M15.5 17h.01",
  contrast: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18",
  music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  speed: "M13 3L5 14h6l-1 7 8-11h-6z",
  hand: "M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3 13.5a1.5 1.5 0 0 1 2.5-1.6L8 15",
  confirm: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6"
};
function icon(n, c) {
  if (!PATHS[n] && K.icon)
    return K.icon(ALIAS[n] || n, c);
  const m = U._hic ??= new Map, k = n + c;
  let u = m.get(k);
  if (!u) {
    u = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${c}' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'><path d='${PATHS[n] || PATHS.info}'/></svg>`)}")`;
    m.set(k, u);
  }
  return u;
}
const A = () => U._hanim || "";
const pos = (x, y, w, h) => `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${Math.max(0, r(w))}px;${h != null ? ` height:${Math.max(0, r(h))}px;` : ""}`;
function txt(key, x, y, w, h, text, st = "", z = 22) {
  return B(key, `${pos(x, y, w, h)} color:${tk.text}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; pointer-events:none; z-index:${z}; ${st} ${A()}`, text);
}
const rel = (b) => !!b?.press?.released;
const hit = (b) => !!b?.press?.pressed;
function hb(key, x, y, w, h, label, kind = "secondary", on = true, ic = null, z = 22, fs = 16) {
  const fill = { primary: tk.accent, secondary: tk.surface2, ghost: "transparent", danger: "transparent", armed: tk.error }[kind];
  const hov = { primary: tk.accentHover, secondary: tk.surface3, ghost: tk.surface2, danger: "rgba(229,83,75,.14)", armed: tk.error }[kind];
  const prs = { primary: tk.accentPress, secondary: tk.surface3, ghost: tk.surface3, danger: "rgba(229,83,75,.24)", armed: "#C9433C" }[kind];
  const col = kind === "primary" ? tk.onAccent : kind === "ghost" ? tk.text2 : kind === "danger" ? tk.error : kind === "armed" ? "#FFFFFF" : tk.text;
  const bd = kind === "secondary" ? tk.line : kind === "danger" ? tk.error : "transparent";
  const ico = ic ? `background-image:${icon(ic, col)}; background-repeat:no-repeat; background-size:20px 20px; background-position:${label ? "12px" : "center"} center; padding-left:${label ? 38 : 0}px;` : "";
  return B(key, `${pos(x, y, w, h)} display:flex; align-items:center; justify-content:${ic && label ? "flex-start" : "center"}; padding:0 12px; ${ico} background-color:${fill}; border:1px solid ${bd}; border-radius:8px; color:${col}; ${F(fs, 600)} white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:${on ? "pointer" : "default"}; opacity:${on ? 1 : 0.38}; ${on ? "" : "pointer-events:none;"} transition:transform 120ms ${EASE()}, background-color 120ms; z-index:${z}; ${on ? `&:hover { background-color:${hov}; } &:active { transform:scale(.97); background-color:${prs}; }` : ""} &:focus-visible { outline:2px solid ${tk.accent}; outline-offset:2px; } ${A()}`, label, true);
}
function ib(key, x, y, w, h, ic, cap = "", on = true, z = 22, active = false) {
  const col = active ? tk.accent : tk.text, o = Math.max(1, r((h - 36) / 2));
  return B(key, `${pos(x, y, w, h)} background-image:${icon(ic, col)}; background-repeat:no-repeat; background-size:20px 20px; background-position:center ${cap ? o + "px" : "center"}; background-color:${active ? tk.surface2 : "transparent"}; border-radius:8px; display:flex; align-items:flex-end; justify-content:center; padding-bottom:${cap ? o : 0}px; color:${active ? tk.accent : tk.text2}; font:600 11px/14px ${K.SANS()}; white-space:nowrap; cursor:${on ? "pointer" : "default"}; opacity:${on ? 1 : 0.38}; ${on ? "" : "pointer-events:none;"} transition:transform 120ms ${EASE()}, background-color 120ms; z-index:${z}; ${on ? `&:hover { background-color:${tk.surface2}; } &:active { transform:scale(.94); background-color:${tk.surface3}; }` : ""} ${A()}`, cap, true);
}
const card = (key, x, y, w, h, z = 20, fill = tk.surface) => B(key, `${pos(x, y, w, h)} background:${fill}; border:1px solid ${tk.line}; border-radius:10px; pointer-events:none; z-index:${z}; ${A()}`);
function sw(key, x, y, on) {
  const b = B(key, `${pos(x, y, 40, 24)} border-radius:12px; background:${on ? tk.accent : tk.surface3}; border:1px solid ${on ? tk.accent : tk.lineStrong}; cursor:pointer; transition:background-color 120ms; z-index:43; ${A()}`, "", true);
  B(key + "k", `${pos(x + (on ? 19 : 3), y + 3, 18, 18)} border-radius:9px; background:${on ? tk.onAccent : tk.text2}; pointer-events:none; transition:left 160ms ${EASE()}; z-index:44; ${A()}`);
  return hit(b);
}
function seg(key, x, y, w, h, opts, val, z = 43) {
  const n = opts.length, sw2 = w / n;
  let out;
  B(key, `${pos(x, y, w, h)} border-radius:8px; background:${tk.surface3}; border:1px solid ${tk.line}; pointer-events:none; z-index:${z}; ${A()}`);
  opts.forEach(([v, label], k) => {
    const on = v === val;
    const b = B(`${key}${k}`, `${pos(x + k * sw2 + 2, y + 2, sw2 - 4, h - 4)} border-radius:6px; display:flex; align-items:center; justify-content:center; background:${on ? tk.surface : "transparent"}; border:1px solid ${on ? tk.lineStrong : "transparent"}; color:${on ? tk.text : tk.text2}; ${F(12, 600)} white-space:nowrap; cursor:pointer; transition:background-color 120ms; z-index:${z + 1}; &:hover { color:${tk.text}; } &:active { transform:scale(.97); } ${A()}`, label, true);
    if (hit(b) && !on)
      out = v;
  });
  return out;
}
const open = (o) => {
  U.overlay = o;
  S("tap");
};
const tip = (x, y, w, h, text) => {
  if (text && U._htips)
    U._htips.push({ x, y, w, h, text });
};
const close = () => {
  if (U.overlay === "swap")
    U.swapSel.clear();
  U._hsugFor = null;
  U.overlay = U.overlay === "keys" && U.keysFrom === "menu" ? "menu" : null;
  U.keysFrom = null;
  S("back");
};
const savePrefs = () => {
  try {
    if (K.savePrefs)
      K.savePrefs();
    else
      storage.write("lexidome/prefs", new TextEncoder().encode(JSON.stringify(U.prefs)));
  } catch {}
};
function geo(L = {}) {
  const W = canvas.width, H = canvas.height;
  const kind = L.kind || (W / H < 0.8 ? "port" : H < 500 ? "land" : "desk");
  const railTop = L.railTop ?? H / 2 - 180, railBot = L.railBot ?? H / 2 + 190;
  const g = { kind, W, H, railTop, railBot };
  if (L.hud && L.act && L.rack) {
    Object.assign(g, { hud: L.hud, rack: L.rack, act: L.act, strip: L.strip, tools: L.tools, side: typeof L.side === "object" ? L.side : null, bx: L.bx, by: L.by, board: L.board });
  } else if (kind === "port") {
    const cell = Math.floor((W - RAIL - 8) / 15), board = cell * 15, by = 48;
    Object.assign(g, { bx: 4, by, board, hud: { x: 4, y: 2, w: W - 8, h: 44 }, rack: { x: 4, y: H - 108, w: 7 * 44 + 24, h: 52 }, act: { x: 4, y: H - 52, w: W - 8, h: 48 } });
    g.strip = { x: 4, y: by + board + 8, w: W - RAIL - 8, h: g.rack.y - 8 - (by + board + 8) };
  } else {
    const pad = kind === "land" ? 4 : 8;
    let gut = 0, cell = Math.floor((H - 2 * pad) / 15);
    if (cell >= 40) {
      gut = H < 900 ? 14 : 16;
      cell = Math.floor((H - 2 * pad - gut) / 15);
    }
    const board = cell * 15, bx = pad + gut, sx = bx + board + (kind === "land" ? 12 : 24 - pad);
    const sw = Math.min(520, W - RAIL - 8 - sx);
    Object.assign(g, { bx, by: pad + gut, board, side: { x: sx, y: pad, w: sw, h: H - 2 * pad }, hud: { x: sx, y: pad, w: sw, h: 44 } });
    if (kind === "land") {
      g.rack = { x: sx, y: H - 56, w: sw, h: 52 };
      g.act = g.rack;
      g.strip = { x: sx, y: 56, w: sw, h: H - 104 - 8 - 56 };
    } else {
      g.rack = { x: sx, y: H - 120, w: sw, h: 56 };
      g.act = { x: sx, y: H - 52, w: sw, h: 44 };
    }
  }
  if (!g.side && kind !== "port")
    g.side = { x: g.hud.x, y: g.hud.y, w: g.hud.w, h: H - g.hud.y };
  if (g.tools) {} else if (kind === "port") {
    const ty = g.rack.y - 48;
    g.tools = { x: 4, y: ty, w: ty > railBot ? W - 8 : W - RAIL - 8, h: 40 };
  } else if (kind === "land")
    g.tools = L.tools || { x: g.side.x, y: H - 104, w: g.side.w, h: 40 };
  else
    g.tools = { x: g.side.x, y: g.rack.y - 44, w: g.side.w, h: 36 };
  return g;
}
const P = () => U.G.players;
const human = () => U.mode !== "pass" ? 0 : U.G.turn;
const nameOf = (k) => P()[k]?.name || (k ? "Purl" : "You");
const pcol = (k) => k ? tk.p1 : tk.p0;
const solo = () => U.mode !== "pass" && P()[1]?.kind === "bot";
function verdict() {
  if (U.G.verdict)
    return U.G.verdict;
  const p = U.G.preview;
  if (!p)
    return null;
  return { ok: !!p.ok, score: p.total ?? 0, bad: p.ok ? null : p.bad || p.words?.find?.((w) => !w.ok)?.word || null, reason: p.reason || "" };
}
function moveList() {
  const G = U.G, pl = P();
  const kOf = (m) => typeof m.by === "number" ? m.by : (m.who ?? m.by) === pl[1]?.name ? 1 : 0;
  if (Array.isArray(G.moves))
    return G.moves.map((m, i) => {
      const kind = m.kind || "play";
      const text = kind === "pass" ? "Pass" : kind === "swap" ? `Swap ${m.count ?? m.n ?? ""}`.trim() : kind === "resign" ? "Resign" : m.display || m.word || "";
      return { n: i + 1, k: kOf(m), coord: m.coord || "", text, word: (m.word || "").replace(/[^A-Za-z]/g, "").toUpperCase(), score: m.score ?? 0, total: m.total, kind, tiles: m.tiles, m };
    });
  const run = [0, 0];
  return G.log.slice().reverse().map((e, i) => {
    const k = e.by === pl[1]?.name ? 1 : 0, kind = /^swapped/.test(e.word) ? "swap" : /^passed/.test(e.word) ? "pass" : "play";
    run[k] += e.total || 0;
    return { n: i + 1, k, coord: "", text: kind === "pass" ? "Pass" : kind === "swap" ? e.word.replace("swapped", "Swap") : e.word, word: (e.word || "").split(" · ")[0], score: e.total || 0, total: run[k], kind, tiles: null, m: e };
  });
}
function unseen() {
  const v = GM.viewerOf ? GM.viewerOf() : P()[0], c = { ...COUNTS };
  const take = (l) => {
    if (c[l] > 0)
      c[l]--;
  };
  for (const t of U.G.board)
    if (t)
      take(t.blank ? "?" : t.l);
  for (const l of v.rack)
    take(l);
  if (GM.cur?.() === v)
    for (const p of U.G.pending)
      take(p.blank ? "?" : p.l);
  let vo = 0, co = 0;
  for (const l in c) {
    if (l === "?")
      continue;
    if ("AEIOU".includes(l))
      vo += c[l];
    else
      co += c[l];
  }
  const other = P().find((p) => p !== v);
  return { c, vo, co, other };
}
function shownScore(k) {
  const CNT = U._hcnt ??= { g: null, from: [0, 0], to: [0, 0], at: [-9, -9], floats: [] };
  const s = P()[k].score;
  if (CNT.g !== U.G) {
    CNT.g = U.G;
    CNT.from = P().map((p) => p.score);
    CNT.to = CNT.from.slice();
    CNT.at = [-9, -9];
    CNT.floats = [];
  }
  if (s !== CNT.to[k]) {
    const now = cur(k);
    CNT.floats.push({ k, d: s - CNT.to[k], at: U.T });
    CNT.from[k] = now;
    CNT.to[k] = s;
    CNT.at[k] = U.T;
    if (CNT.floats.length > 6)
      CNT.floats.shift();
  }
  return cur(k);
  function cur(k) {
    const CNT = U._hcnt;
    const t = calm() ? 1 : Math.min(1, (U.T - CNT.at[k]) / 0.45);
    const e = 1 - Math.pow(1 - t, 3);
    return r(CNT.from[k] + (CNT.to[k] - CNT.from[k]) * e);
  }
}
function hudRow(g) {
  const h = g.hud, gap = 4, icw = 44, bagW = 62;
  if (hit(ib("h_menu", h.x, h.y, icw, h.h, "menu", "", true, 22, U.overlay === "menu")))
    open("menu");
  tip(h.x, h.y, icw, h.h, "Menu · settings, rules, undo");
  const cw = (h.w - icw * 2 - bagW - gap * 4) / 2;
  let x = h.x + icw + gap;
  for (let k = 0;k < 2; k++) {
    scoreCell(k, x, h.y, cw, h.h);
    x += cw + gap;
  }
  const low = U.G.bag.length <= 7;
  const bag = B("h_bag", `${pos(x, h.y, bagW, h.h)} background-color:${tk.surface}; background-image:${icon("bag", low ? tk.accent : tk.text2)}; background-repeat:no-repeat; background-size:18px 18px; background-position:10px center; border:1px solid ${tk.line}; border-radius:8px; display:flex; align-items:center; justify-content:flex-end; padding-right:10px; color:${low ? tk.accent : tk.text}; ${F(16, 600)} cursor:pointer; transition:transform 120ms ${EASE()}, background-color 120ms; z-index:22; &:hover { background-color:${tk.surface2}; } &:active { transform:scale(.96); background-color:${tk.surface3}; }`, String(U.G.bag.length), true);
  if (hit(bag) && !U.overlay)
    open("bag");
  tip(x, h.y, bagW, h.h, `Tile bag · ${U.G.bag.length} left, see what is unseen`);
  const mx = h.x + h.w - icw;
  if (hit(ib("h_moves", mx, h.y, icw, h.h, "list", "", true, 22, U.overlay === "moves"))) {
    U.movesFor = null;
    open(U.overlay === "moves" ? null : "moves");
  }
  tip(mx, h.y, icw, h.h, "All moves");
  B("h_movesd", `${pos(mx + 30, h.y + 8, 8, 8)} border-radius:4px; background:${U.G.over ? tk.text3 : pcol(U.G.turn)}; pointer-events:none; z-index:23;`);
}
function scoreCell(k, x, y, w, h) {
  const p = P()[k], mover = U.G.turn === k && !U.G.over;
  (U._hscr ??= [])[k] = { x, y, w, h, T: U.T };
  const cb = B("h_c" + k, `${pos(x, y, w, h)} background:${tk.surface}; border:1px solid ${U.overlay === "moves" && U.movesFor === k ? tk.lineStrong : tk.line}; border-radius:10px; cursor:pointer; z-index:21; transition:background-color 120ms, transform 120ms ${EASE()}; &:hover { background:${tk.surface2}; } &:active { transform:scale(.98); background:${tk.surface3}; }`, "", true);
  if (hit(cb) && (!U.overlay || U.overlay === "moves")) {
    U.movesFor = k;
    U.overlay = "moves";
    S("tap");
  }
  tip(x, y, w, h, p.name === "You" ? "Your moves" : `${p.name}'s moves`);
  B("h_cd" + k, `${pos(x + 10, y + 9, 6, 6)} border-radius:3px; background:${pcol(k)}; pointer-events:none; z-index:22;`);
  const clock = U.G.clock?.[k];
  const cw = clock != null ? 52 : 0;
  txt("h_cn" + k, x + 20, y + 4, w - 28 - cw, 16, p.name, `color:${tk.text2}; ${F(12, 500)}`);
  txt("h_cs" + k, x + 10, y + 18, w - 18 - cw, 24, String(shownScore(k)), `color:${tk.text}; ${F(20, 700)}`);
  if (clock != null) {
    const s = Math.abs(Math.round(clock));
    txt("h_ck" + k, x + w - cw - 8, y + 20, cw, 22, `${clock < 0 ? "−" : ""}${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, `text-align:right; color:${clock < 60 ? tk.error : tk.text2}; ${F(14, 600)}`);
  }
  B("h_cb" + k, `${pos(x + 6, y + h - 3, w - 12, 3)} border-radius:2px; background:${pcol(k)}; opacity:${mover ? 1 : 0}; transition:opacity 180ms; pointer-events:none; z-index:22;`);
  for (const f of U._hcnt?.floats || []) {
    if (f.k !== k || U.T - f.at > 0.65 || !f.d)
      continue;
    txt(`h_f${k}_${r(f.at * 100)}`, x + w - 64 - cw, y + 18, 54, 20, `${f.d > 0 ? "+" : "−"}${Math.abs(f.d)}`, `text-align:right; color:${f.d > 0 ? tk.success : tk.error}; ${F(14, 700)} ${calm() ? "" : `animation:hfl 600ms ${EASE()} both; @keyframes hfl { 0% { transform:translateY(4px); opacity:0 } 25% { opacity:1 } 100% { transform:translateY(-8px); opacity:0 } }`}`, 24);
  }
}
function verbs() {
  const G = U.G;
  return {
    recall() {
      GM.recallAll();
      G.typed = [];
      S("back");
    },
    shuffle() {
      GM.shuffle();
    },
    undo() {
      if (GM.liftLast)
        GM.liftLast();
      else {
        const p = G.pending.pop();
        if (p) {
          GM.cur().rack.push(p.blank ? "?" : p.l);
          GM.previewNow();
          S("back");
        }
      }
    },
    swap() {
      GM.recallAll();
      U.swapSel.clear();
      U._hsugFor = null;
      U.bagTab = "swap";
      open("swap");
    },
    pass() {
      GM.askPass();
    },
    play() {
      GM.playWord();
    },
    hint() {
      GM.doHint();
    },
    radar() {
      GM.doRadar();
    },
    zoom() {
      G.zoom = !G.zoom;
      if (G.zoom)
        GM.centerZoom(G.touch ?? 112);
      S(G.zoom ? "zoomIn" : "tap");
    },
    crib() {
      open("crib");
    },
    keys() {
      U.keysFrom = null;
      open("keys");
    }
  };
}
function passWarn() {
  const G = U.G;
  if (!G || G.over)
    return 0;
  if (G.passWarn != null)
    return G.passWarn > 0 && G.passWarn <= 2 ? G.passWarn : 0;
  const left = 6 - (G.scoreless || 0);
  return left > 0 && left <= 2 ? left : 0;
}
function playLabel(human) {
  const G = U.G, v = verdict();
  if (!human)
    return { t: G.over ? "Game over" : String(nameOf(G.turn)).length <= 9 ? `${nameOf(G.turn)} is playing` : U.mode === "online" ? "Their turn" : "Waiting", on: false };
  if (G.queued || !ready() && G.pending.length)
    return { t: "Checking…", on: false };
  if (!G.pending.length)
    return { t: "Play", on: false };
  if (v && !v.ok)
    return { t: v.bad ? "Not a word" : v.reason ? "Can't play" : "Play", on: !!(v && !v.bad && !v.reason) };
  return { t: v ? `Play  +${v.score}` : "Play", on: true };
}
function actions(g, human) {
  const G = U.G, V = verbs(), pend = G.pending.length > 0, canSwap = human && G.bag.length >= 7, pl = playLabel(human);
  const rs = pend ? ["recall", "Recall", V.recall] : ["shuffle", "Shuffle", V.shuffle];
  const passArmed = GM.armed?.("pass");
  if (g.kind === "land") {
    const pa = g.act !== g.rack && g.act.w >= 60 ? g.act : { x: g.rack.x + g.rack.w - 85, y: g.rack.y, w: 85, h: 52 };
    const b = hb("h_play", pa.x, pa.y + 4, pa.w, 44, pl.on ? pl.t.replace("  ", " ") : pl.t === "Not a word" ? "Invalid" : "Play", "primary", pl.on, null, 22, 15);
    if (rel(b) && pl.on)
      V.play();
    return;
  }
  const a = g.act, pw0 = passWarn();
  if (g.kind === "port") {
    const left = U.prefs?.hand === "left", passW = passArmed ? 68 : pw0 ? 124 : 68;
    const playW = a.w - 56 - 56 - passW - 4;
    const seq = [["rs", 52], ["sw", 52], ["pass", passW], ["play", playW]];
    if (left)
      seq.reverse();
    let x = a.x;
    const at = {};
    for (const [id, w] of seq) {
      at[id] = x;
      x += w + 4;
    }
    if (hit(ib("h_rs", at.rs, a.y, 52, a.h, rs[0], rs[1], human && (pend || GM.cur().rack.length > 1))))
      rs[2]();
    if (hit(ib("h_sw", at.sw, a.y, 52, a.h, "swap", "Swap", canSwap)))
      V.swap();
    if (hit(hb("h_pass", at.pass, a.y + 2, passW, a.h - 4, passArmed ? "Sure?" : pw0 ? `Pass (ends in ${pw0})` : "Pass", passArmed ? "armed" : pw0 ? "danger" : "ghost", human, null, 22, pw0 && !passArmed ? 12 : 14)))
      V.pass();
    const b = hb("h_play", at.play, a.y + 2, playW, a.h - 4, pl.t, "primary", pl.on, null, 22, 16);
    if (rel(b) && pl.on)
      V.play();
    if (pend && human) {
      const rx = g.rack.x + g.rack.w + 4;
      if (a.x + a.w - rx >= 40) {
        if (hit(ib("h_undo", rx, g.rack.y + 4, 44, 44, "undo", "", true)))
          V.undo();
      }
    }
    return;
  }
  let x = a.x;
  if (hit(ib("h_rs", x, a.y, 44, a.h, rs[0], "", human && (pend || GM.cur().rack.length > 1))))
    rs[2]();
  tip(x, a.y, 44, a.h, pend ? "Recall · Esc" : "Shuffle · Up");
  x += 48;
  if (hit(ib("h_undo", x, a.y, 44, a.h, "undo", "", human && pend)))
    V.undo();
  tip(x, a.y, 44, a.h, "Lift last tile · Backspace");
  x += 48;
  const passW = pw0 && !passArmed ? 156 : 116;
  const pw = Math.min(220, a.w - (x - a.x) - 124 - passW - 8);
  if (hit(hb("h_sw", x, a.y, 116, a.h, "Swap", "secondary", canSwap, "swap", 22, 14)))
    V.swap();
  tip(x, a.y, 116, a.h, "Swap tiles · ends your turn");
  x += 124;
  if (hit(hb("h_pass", x, a.y, passW, a.h, passArmed ? "Tap to pass" : pw0 ? `Pass (ends in ${pw0})` : "Pass", passArmed ? "armed" : pw0 ? "danger" : "secondary", human, passArmed || pw0 ? null : "pass", 22, 14)))
    V.pass();
  tip(x, a.y, passW, a.h, pw0 ? `Pass · the game ends after ${pw0} more scoreless turn${pw0 > 1 ? "s" : ""}` : "Pass · ends your turn");
  const b = hb("h_play", a.x + a.w - pw, a.y, pw, a.h, pl.t, "primary", pl.on, null, 22, 16);
  tip(a.x + a.w - pw, a.y, pw, a.h, "Play · Enter");
  if (rel(b) && pl.on)
    V.play();
}
function tools(g, human) {
  const G = U.G, V = verbs(), t = g.tools, hasR = !!U.BOT?.radar;
  const xh = G.net ? 0 : K.extraHints?.() | 0;
  const hintCap = G.hintStage === 1 ? "Show word" : G.hints > 0 ? `Hint ${G.hints}` : xh > 0 ? `Hint +${xh}` : G.net ? "Hint 0" : "Get hints";
  const hintOn = human && (G.hints > 0 || !G.net);
  if (g.kind === "land") {
    const pend = G.pending.length > 0, passArmed = GM.armed?.("pass");
    const list = [
      pend ? ["recall", "Recall", V.recall, human] : ["shuffle", "Shuffle", V.shuffle, human],
      ["undo", "Undo", V.undo, human && pend],
      ["swap", "Swap", V.swap, human && G.bag.length >= 7],
      ["pass", passArmed ? "Sure?" : passWarn() ? `Pass (${passWarn()})` : "Pass", V.pass, human, passArmed],
      ["hint", hintCap, V.hint, hintOn],
      ...hasR ? [["radar", `Radar ${G.radars}`, V.radar, human && G.radars > 0 && ready()]] : [],
      ["book", "2-letter", V.crib, true]
    ];
    const w = Math.min(64, (t.w - (list.length - 1) * 4) / list.length);
    list.forEach(([ic, cap, fn, on, act], k) => {
      if (hit(ib("h_t" + k, t.x + k * (w + 4), t.y, w, t.h, ic, cap, on, 22, !!act)))
        fn();
    });
    return;
  }
  const list = [["hint", hintCap, V.hint, hintOn], ...hasR ? [["radar", `Radar ${G.radars}`, V.radar, human && G.radars > 0 && ready()]] : [], ["book", g.kind === "port" ? "2s" : "2-letter", V.crib, true]];
  if (g.kind === "port")
    list.push([G.zoom ? "zoomOut" : "zoomIn", G.zoom ? "Fit" : "Zoom", V.zoom, true]);
  else
    list.push(["keyboard", "Keys", V.keys, true]);
  let x = t.x;
  const each = Math.min(g.kind === "port" ? 104 : 128, (t.w - (list.length - 1) * 8) / list.length);
  const tips = { hint: "Hint · shows a word you can play", radar: "Radar · rings every square you can reach", book: "Two-letter words", keyboard: "Keyboard shortcuts", zoomIn: "Zoom the board", zoomOut: "Fit the board" };
  list.forEach(([ic, cap, fn, on], k) => {
    if (hit(hb("h_t" + k, x, t.y, each, t.h, cap, "ghost", on, ic, 22, 14)))
      fn();
    if (g.kind === "desk")
      tip(x, t.y, each, t.h, tips[ic]);
    x += each + 8;
  });
}
function stack(x, y, w, bottom) {
  let cy = y;
  return { take(h, gap = 8) {
    if (cy + h > bottom)
      return null;
    const r0 = { x, y: cy, w, h };
    cy += h + gap;
    return r0;
  }, get y() {
    return cy;
  }, bottom };
}
function chipRow(key, R, dot, text, right = "", press = true, z = 21) {
  const b = B(key, `${pos(R.x, R.y, R.w, R.h)} background:${tk.surface}; border:1px solid ${tk.line}; border-radius:8px; cursor:${press ? "pointer" : "default"}; ${press ? "" : "pointer-events:none;"} transition:background-color 120ms, transform 120ms ${EASE()}; z-index:${z}; &:hover { background:${tk.surface2}; } &:active { transform:scale(.99); background:${tk.surface3}; } ${calm() ? "" : `animation:hin 200ms ${EASE()} both; @keyframes hin { from { opacity:0; transform:translateY(4px) } to { opacity:1; transform:none } }`}`, "", press);
  let tx = R.x + 12;
  if (dot) {
    B(key + "d", `${pos(R.x + 12, R.y + R.h / 2 - 4, 8, 8)} border-radius:4px; background:${dot}; pointer-events:none; z-index:${z + 1};`);
    tx += 16;
  }
  const rw = right ? 64 : 0;
  txt(key + "t", tx, R.y + (R.h - 20) / 2, R.x + R.w - tx - rw - 12, 20, text, `color:${tk.text}; ${F(14, 500)}`, z + 1);
  if (right)
    txt(key + "r", R.x + R.w - rw - 12, R.y + (R.h - 20) / 2, rw, 20, right, `text-align:right; color:${tk.text}; ${F(14, 700)}`, z + 1);
  return hit(b);
}
function toastNow() {
  const G = U.G, EVT = U._hevt ??= { seen: 0, text: "", at: -9, g: null };
  if (EVT.g !== G) {
    EVT.g = G;
    EVT.seen = U.T;
    EVT.at = -9;
  }
  for (const e of G.events || [])
    if (e.at > EVT.seen) {
      EVT.seen = e.at;
      EVT.at = e.at;
      const who = typeof e.who === "number" ? nameOf(e.who) : e.who || "";
      EVT.text = e.kind === "lead" ? `${who === nameOf(human()) && solo() ? "You take" : who + " takes"} the lead` : e.kind === "bagLow" ? `${G.bag.length} tiles left in the bag` : e.kind === "endgame" ? `Bag empty — ${nameOf(1 - human())} holds ${P()[1 - human()].rack.length}` : e.kind === "bingo" ? `Bingo! ${who} · ${e.word || ""} +${e.score ?? ""}` : "";
    }
  const t = U.toast && U.T - U.toast.at < 2.2 ? { text: String(U.toast.text).replace(/^[^\w"'(]+\s*/, ""), bad: U.toast.bad, at: U.toast.at } : null;
  const e = EVT.text && U.T - EVT.at < 2.2 ? { text: EVT.text, bad: false, at: EVT.at } : null;
  return t && e ? t.at > e.at ? t : e : t || e;
}
function coachNow() {
  const G = U.G, rt = G.rate;
  if (!rt || U.prefs.coach === "after")
    return null;
  if (U.T - rt.at > 25 || G.turn === human() && G.pending.length && U.T - rt.at > 2)
    return null;
  const mv = (G.moves || []).filter((m) => m.kind === "play" && m.grade).slice(-1)[0];
  const grade = mv?.grade || (rt.n >= 5 ? "Best" : rt.n >= 4 ? "Good" : rt.n >= 3 ? "Slip" : "Miss");
  if (U.prefs.coach === "miss" && (grade === "Best" || grade === "Good"))
    return null;
  const best = mv?.best || G.review?.slice(-1)[0]?.best;
  const lost = mv?.lost ?? (best ? best.score - (G.review?.slice(-1)[0]?.score ?? 0) : 0);
  const text = grade === "Best" ? "Best · the top play on this board" : `${grade} · ${lost} below best${best ? ` (${best.word}${best.coord ? " " + best.coord : ""} ${best.score})` : ""}`;
  return { grade, text, dot: grade === "Best" || grade === "Good" ? tk.success : grade === "Slip" ? tk.accent : tk.error, tiles: best?.tiles || null };
}
function purlPanel(R, key) {
  const G = U.G, thinking = GM.cur().kind === "bot" && !G.over;
  B(key, `${pos(R.x, R.y, R.w, R.h)} background:${tk.surface}; border:1px solid ${tk.line}; border-radius:10px; pointer-events:none; z-index:21;`);
  B(key + "a", `${pos(R.x + 12, R.y + 12, 32, 32)} border-radius:16px; background-color:${tk.p1}; background-image:${icon("bot", tk.bg)}; background-size:20px 20px; background-repeat:no-repeat; background-position:center; pointer-events:none; z-index:22;`);
  txt(key + "n", R.x + 56, R.y + 8, 60, 20, "Purl", `${F(16, 600)}`);
  const lv = { easy: "Easy", normal: "Normal", hard: "Hard" }[U.level] || U.level || "";
  if (lv)
    txt(key + "l", R.x + 104, R.y + 10, 56, 18, lv, `text-align:center; border:1px solid ${tk.lineStrong}; border-radius:9px; color:${tk.text2}; ${F(11, 600)} line-height:16px;`);
  const TH = U._hth ??= { g: null, on: false, at: 0 };
  if (TH.g !== G || TH.on !== thinking) {
    TH.g = G;
    TH.on = thinking;
    TH.at = U.T;
  }
  const long = thinking && U.T - TH.at > 2;
  const ln = long ? "Purl is thinking…" : thinking ? G.botLine || "Thinking" : G.botLine || "Your move.";
  B(key + "s", `${pos(R.x + 56, R.y + 28, R.w - 68, R.h - 32)} color:${tk.text2}; ${F(14)} white-space:normal; overflow:hidden; display:-webkit-box; -webkit-line-clamp:${R.h > 70 ? 2 : 1}; -webkit-box-orient:vertical; pointer-events:none; z-index:22;`, ln);
  if (thinking && !calm())
    for (let k = 0;k < 3; k++)
      B(key + "t" + k, `${pos(R.x + R.w - 40 + k * 9, R.y + 16, 4, 4)} border-radius:2px; background:${tk.p1}; pointer-events:none; z-index:22; animation:hdot 900ms ${k * 150}ms infinite both; @keyframes hdot { 0%,100% { opacity:.2 } 40% { opacity:1 } }`);
}
function meaningInline(R, key) {
  const d = U.G.def;
  if (!d)
    return false;
  const b = B(key, `${pos(R.x, R.y, R.w, R.h)} background:${tk.surface}; border:1px solid ${tk.line}; border-radius:10px; cursor:pointer; z-index:21; &:hover { background:${tk.surface2}; }`, "", true);
  txt(key + "w", R.x + 12, R.y + 8, R.w - 60, 22, d.word, `${F(16, 700)} letter-spacing:.04em;`);
  B(key + "d", `${pos(R.x + 12, R.y + 30, R.w - 24, R.h - 36)} color:${tk.text2}; ${F(14)} white-space:normal; overflow:hidden; display:-webkit-box; -webkit-line-clamp:${Math.max(1, Math.floor((R.h - 36) / 20))}; -webkit-box-orient:vertical; pointer-events:none; z-index:22;`, d.text || "Looking it up…");
  if (hit(ib(key + "x", R.x + R.w - 40, R.y + 4, 36, 32, "close", "", true, 23))) {
    U.G.def = null;
    S("back");
    return true;
  }
  if (hit(b))
    open("meaning");
  return true;
}
function moveRows(x, y, w, rowH, list, keyp, z = 22, onTap) {
  list.forEach((m, k) => {
    const yy = y + k * rowH;
    const b = B(`${keyp}${k}`, `${pos(x, yy, w, rowH)} border-bottom:1px solid ${tk.line}; cursor:pointer; z-index:${z}; transition:background-color 120ms; &:hover { background:${tk.surface2}; } &:active { background:${tk.surface3}; } ${A()}`, "", true);
    const cy = yy + (rowH - 20) / 2;
    txt(`${keyp}${k}n`, x + 4, cy, 24, 20, String(m.n), `color:${tk.text3}; ${F(12)}`, z + 1);
    B(`${keyp}${k}c`, `${pos(x + 30, yy + rowH / 2 - 3, 6, 6)} border-radius:3px; background:${pcol(m.k)}; pointer-events:none; z-index:${z + 1}; ${A()}`);
    txt(`${keyp}${k}o`, x + 42, cy, 40, 20, m.coord, `color:${tk.text2}; ${F(12, 500)}`, z + 1);
    txt(`${keyp}${k}w`, x + 84, cy, w - 84 - 104, 20, m.text, `color:${m.kind === "play" ? tk.text : tk.text2}; ${F(14, m.kind === "play" ? 600 : 400)} letter-spacing:.02em;`, z + 1);
    txt(`${keyp}${k}s`, x + w - 100, cy, 44, 20, m.kind === "play" ? `+${m.score}` : "", `text-align:right; color:${tk.text}; ${F(14, 600)}`, z + 1);
    txt(`${keyp}${k}t`, x + w - 52, cy, 46, 20, m.total != null ? String(m.total) : "", `text-align:right; color:${tk.text3}; ${F(12)}`, z + 1);
    if (hit(b))
      onTap(m);
  });
}
function tapMove(m) {
  if (m.tiles?.length)
    U.G.flash = { tiles: m.tiles, at: U.T };
  if (m.kind === "play" && m.word) {
    GM.defineWord?.(m.word);
    U.overlay = "meaning";
  } else
    S("tap");
}
function lastChip(R, key) {
  const ms = moveList();
  const m = ms[ms.length - 1];
  const text = m ? `${nameOf(m.k)} · ${m.coord ? m.coord + " " : ""}${m.text}` : "First word crosses the centre star";
  if (chipRow(key, R, m ? pcol(m.k) : tk.accent, text, m && m.kind === "play" ? `+${m.score}` : "", !!m))
    open("moves");
}
function strip(g) {
  const s = g.strip;
  if (!s || s.h < 32)
    return;
  const st = stack(s.x, s.y, s.w, g.kind === "land" ? s.y + s.h : g.tools.y - 8);
  let R = st.take(32);
  if (R)
    lastChip(R, "h_last");
  if (solo()) {
    R = st.take(g.kind === "land" ? 48 : 64);
    if (R)
      purlPanel(R, "h_purl");
  }
  const c = coachNow();
  if (c) {
    R = st.take(32);
    if (R && chipRow("h_coach", R, c.dot, c.text)) {
      U.G.coachGhost = U.G.coachGhost ? null : c.tiles;
      S("tap");
    }
  }
  const t = toastNow();
  if (t) {
    R = st.take(32);
    if (R)
      chipRow("h_toast" + r(t.at * 100), R, t.bad ? tk.error : tk.accent, t.text, "", false);
  }
  passChip(st);
  if (U.G.def && U.T - U.G.def.at < 30) {
    const h = Math.min(104, st.bottom - st.y);
    if (h >= 56)
      meaningInline(st.take(h), "h_mean");
  }
  const left = st.bottom - st.y;
  if (g.kind === "port" && left >= 64) {
    const ms = moveList(), n = Math.min(ms.length - 1, Math.floor((left - 8) / 28));
    if (n > 0)
      moveRows(s.x, st.y, s.w, 28, ms.slice(-1 - n, -1), "h_pk", 21, tapMove);
  }
}
function passChip(st) {
  const w = passWarn();
  if (!w)
    return;
  const R = st.take(32);
  if (R)
    chipRow("h_pw", R, tk.error, w === 1 ? "One more scoreless turn ends the game" : "Two more scoreless turns end the game", "", false);
}
function tracker(R) {
  const u = unseen(), keys = Object.keys(COUNTS);
  card("h_tr", R.x, R.y, R.w, R.h, 20);
  const oth = u.other, bag = U.G.bag.length;
  txt("h_trh", R.x + 12, R.y + 8, R.w - 24, 18, bag ? `Unseen · Bag ${bag} · ${oth.name} ${oth.rack.length} · vowels ${u.vo} / consonants ${u.co}` : `Bag empty · ${oth.name} holds ${oth.rack.length}`, `color:${tk.text2}; ${F(12, 500)}`);
  if (!bag) {
    oth.rack.forEach((l, k) => K.tile("h_trk" + k, R.x + 12 + k * 40, R.y + 34, 36, l, l === "?", "", 22));
    return;
  }
  const cols = 9, cw = (R.w - 24) / cols, ch = (R.h - 36) / 3;
  keys.forEach((l, k) => {
    const n = Math.max(0, u.c[l] || 0);
    txt("h_tr" + k, R.x + 12 + k % cols * cw, R.y + 32 + Math.floor(k / cols) * ch, cw - 4, ch - 4, `${l} ${n}`, `color:${n ? tk.text : tk.text3}; ${F(13, n ? 600 : 400)} line-height:${r(ch - 4)}px; ${n ? "" : "text-decoration:line-through;"}`);
  });
}
function sideColumn(g) {
  const sd = g.side, top = g.hud.y + g.hud.h + 8, bottom = g.tools.y - 8, st = stack(sd.x, top, sd.w, bottom);
  let R = st.take(122);
  if (R)
    tracker(R);
  if (solo()) {
    R = st.take(64);
    if (R)
      purlPanel(R, "h_purl");
  }
  const c = coachNow();
  if (c) {
    R = st.take(32);
    if (R && chipRow("h_coach", R, c.dot, c.text)) {
      U.G.coachGhost = U.G.coachGhost ? null : c.tiles;
      S("tap");
    }
  }
  const t = toastNow();
  if (t) {
    R = st.take(32);
    if (R)
      chipRow("h_toast" + r(t.at * 100), R, t.bad ? tk.error : tk.accent, t.text, "", false);
  }
  passChip(st);
  if (U.G.def && U.T - U.G.def.at < 30) {
    R = st.take(96);
    if (R)
      meaningInline(R, "h_mean");
  }
  const left = bottom - st.y;
  if (left < 60) {
    R = st.take(32);
    if (R)
      lastChip(R, "h_last");
    return;
  }
  card("h_ml", sd.x, st.y, sd.w, left, 20);
  txt("h_mlh", sd.x + 12, st.y + 8, sd.w - 120, 20, "Moves", `${F(14, 600)}`);
  const ms = moveList(), n = Math.floor((left - 40) / 30), list = ms.slice(-n);
  if (ms.length > n && hit(hb("h_mla", sd.x + sd.w - 92, st.y + 4, 84, 28, "All", "ghost", true, null, 22, 12)))
    open("moves");
  if (!ms.length)
    txt("h_mle", sd.x + 12, st.y + 36, sd.w - 24, 20, "No moves yet. The first word must cross the centre star.", `color:${tk.text3}; ${F(14)}`);
  moveRows(sd.x + 4, st.y + 34, sd.w - 8, 30, list, "h_mr", 21, tapMove);
}
function sheet(key, g, wantW, wantH, title) {
  const { W, H } = g, port = g.kind === "port";
  const w = port ? W - RAIL - 8 : Math.min(wantW, W - RAIL - 16), h = Math.min(wantH, port ? H * 0.85 : H - 16);
  const x = port ? 4 : (W - RAIL - w) / 2, y = port ? H - h - 4 : (H - h) / 2;
  const scr = B(key + "_s", `position:absolute; left:0; top:0; width:100%; height:100%; background:${tk.scrim}; z-index:40; ${calm() ? "" : "animation:hsc 160ms ease-out both; @keyframes hsc { from { opacity:0 } }"}`, "", true);
  const was = U._hShown;
  U._hShown = { ov: U.overlay, T: U.T };
  U._hsheet = { x, y, w, h, T: U.T };
  const kb = U.KB?.lexi?.keys ?? U.KB?.["lexi/keys"];
  if (hit(scr) && U.overlay === "moves") {
    const px = pointer.x, py = pointer.y;
    const k = (U._hscr || []).findIndex((c) => c && c.T === U.T && px >= c.x && px <= c.x + c.w && py >= c.y && py <= c.y + c.h);
    if (k >= 0) {
      if (U.movesFor !== k) {
        U.movesFor = k;
        S("tap");
      }
      return { x: x + 16, y: y + 56, w: w - 32, h: h - 72 };
    }
  }
  if (hit(scr) || kb?.esc?.pressed && was?.ov === U.overlay && was.T < U.T) {
    U._hswipe = null;
    close();
    return { x: x + 16, y: y + 56, w: w - 32, h: h - 72 };
  }
  U._hanim = calm() ? "" : `animation:hsu 200ms ${EASE()} both; @keyframes hsu { from { opacity:0; transform:translateY(12px) } to { opacity:1; transform:none } }`;
  const cb = B(key + "_c", `${pos(x, y, w, h)} background:${tk.surface}; border:1px solid ${tk.lineStrong}; border-radius:12px; box-shadow:${ELEV()}; z-index:41; ${A()}`, "", true);
  if (port || pointer.touch) {
    if (port)
      B(key + "_g", `${pos(x + w / 2 - 18, y + 6, 36, 4)} border-radius:2px; background:${tk.lineStrong}; pointer-events:none; z-index:42; ${A()}`);
    const inCard = pointer.x >= x && pointer.x <= x + w && pointer.y >= y && pointer.y <= y + h, down = pointer.down || !!cb?.press?.held || !!cb?.press?.pressed;
    const SW = U._hswipe;
    if (down && !SW && inCard)
      U._hswipe = { x0: pointer.x, y0: pointer.y, dx: 0, dy: 0, ov: U.overlay };
    else if (down && SW) {
      SW.dx = pointer.x - SW.x0;
      SW.dy = pointer.y - SW.y0;
    } else if (!down && SW) {
      U._hswipe = null;
      if (SW.ov === U.overlay && SW.dy >= 60 && SW.dy > Math.abs(SW.dx)) {
        close();
        return { x: x + 16, y: y + 56, w: w - 32, h: h - 72 };
      }
    }
  }
  txt(key + "_t", x + 16, y + 14, w - 80, 26, title, `${F(20, 700)}`, 42);
  if (hit(ib(key + "_x", x + w - 52, y + 6, 44, 44, "close", "", true, 42)))
    close();
  return { x: x + 16, y: y + 56, w: w - 32, h: h - 72 };
}
function bagSheet(g) {
  const swapping = U.overlay === "swap", human0 = GM.humanTurn();
  const C0 = sheet("h_bg", g, 460, 470, "Tile bag");
  const tab = seg("h_bgt", C0.x, C0.y, Math.min(240, C0.w), 36, [["bag", "Unseen"], ["swap", "Swap"]], swapping ? "swap" : "bag");
  if (tab) {
    if (tab === "swap")
      GM.recallAll();
    U.swapSel.clear();
    U.overlay = tab;
    S("tap");
  }
  const y = C0.y + 48;
  if (!swapping) {
    const u = unseen(), keys = Object.keys(COUNTS), bag = U.G.bag.length, oth = u.other;
    txt("h_bgl", C0.x, y, C0.w, 20, bag ? `Bag ${bag} · ${oth.name} ${oth.rack.length} · vowels ${u.vo} / consonants ${u.co}` : `Bag empty · ${oth.name} holds:`, `color:${tk.text2}; ${F(14)}`, 42);
    if (!bag) {
      oth.rack.forEach((l, k) => K.tile("h_bgo" + k, C0.x + k * 46, y + 52, 42, l, l === "?", A(), 43));
      return;
    }
    const cols = C0.w < 380 ? 6 : 7, cw = C0.w / cols, ch = Math.min(40, (C0.h - 76) / Math.ceil(keys.length / cols));
    keys.forEach((l, k) => {
      const n = Math.max(0, u.c[l] || 0), x = C0.x + k % cols * cw, yy = y + 30 + Math.floor(k / cols) * ch;
      B("h_bgc" + k, `${pos(x, yy, cw - 6, ch - 6)} background:${n ? tk.surface2 : "transparent"}; border:1px solid ${tk.line}; border-radius:6px; display:flex; align-items:center; justify-content:space-between; padding:0 ${cw < 60 ? 6 : 10}px; white-space:nowrap; overflow:hidden; color:${n ? tk.text : tk.text3}; ${F(cw < 60 ? 13 : 14, 600)} pointer-events:none; z-index:42; ${A()}`, `${l === "?" ? "?" : l} ${n}`);
    });
    return;
  }
  const rk = GM.cur().rack, s = Math.min(48, (C0.w - 6 * 6) / 7), ok = human0 && U.G.bag.length >= 7;
  const sk = (U.G.turns ?? 0) + ":" + rk.join("");
  if (ok && U._hsugFor !== sk && U.BOT?.exchangePick) {
    U._hsugFor = sk;
    U._hsug = null;
    try {
      const pick = U.BOT.exchangePick(rk.slice()) || [], left = rk.map((l, k) => [l, k]), sel = [];
      for (const l of pick) {
        const i = left.findIndex(([a]) => a === l || l === " " && a === "?");
        if (i >= 0) {
          sel.push(left[i][1]);
          left.splice(i, 1);
        }
      }
      if (sel.length) {
        U.swapSel.clear();
        sel.forEach((k) => U.swapSel.add(k));
        U._hsug = sel.slice().sort().join(",");
      }
    } catch {}
  }
  const sugOn = !!U._hsug && [...U.swapSel].sort().join(",") === U._hsug;
  txt("h_bgl", C0.x, y, C0.w, 20, ok ? "Pick the tiles to put back. Swapping ends your turn." : U.G.bag.length < 7 ? `Swapping needs 7 tiles in the bag (${U.G.bag.length} left).` : "Wait for your turn.", `color:${ok ? tk.text2 : tk.error}; ${F(14)}`, 42);
  rk.forEach((l, k) => {
    const on = U.swapSel.has(k);
    const t = K.tile("h_bgs" + k, C0.x + k * (s + 6), y + 44 + (on ? -4 : 0), s, l, l === "?", `transition:top 120ms ${EASE()}; ${on ? `box-shadow:0 0 0 2px ${tk.accent};` : ""} ${A()}`, 43, ok);
    if (hit(t) && ok) {
      on ? U.swapSel.delete(k) : U.swapSel.add(k);
      S("pick");
    }
  });
  if (sugOn)
    txt("h_bgsg", C0.x, y + 44 + s + 4, C0.w, 16, "Suggested · Purl's pick to keep a balanced rack", `color:${tk.accent}; ${F(12, 600)}`, 42);
  const n = U.swapSel.size, by = y + 44 + s + 24;
  if (ok && hit(hb("h_bga", C0.x, by, 120, 36, "All", "secondary", true, null, 43, 14))) {
    if (U.swapSel.size === rk.length)
      U.swapSel.clear();
    else
      rk.forEach((_, k) => U.swapSel.add(k));
    S("tap");
  }
  const go2 = hb("h_bgg", C0.x + C0.w - Math.min(220, C0.w - 128), by, Math.min(220, C0.w - 128), 44, n ? `Swap ${n} tile${n > 1 ? "s" : ""}` : "Swap", "primary", ok && n > 0, null, 43, 16);
  if (rel(go2) && ok && n && GM.doSwap) {
    const idx = [...U.swapSel];
    U.swapSel.clear();
    U._hsugFor = null;
    U.overlay = null;
    GM.doSwap(idx);
  } else if (rel(go2) && ok && n) {
    const p = GM.cur(), out = [...U.swapSel].sort((a, b) => b - a).map((k) => p.rack.splice(k, 1)[0]);
    drawTiles(U.G.bag, p.rack);
    for (const l of out)
      U.G.bag.splice(Math.floor(Math.random() * (U.G.bag.length + 1)), 0, l);
    U.G.log.unshift({ by: p.name, word: `swapped ${out.length}`, total: 0 });
    if (Array.isArray(U.G.moves))
      U.G.moves.push({ by: U.G.turn, who: p.name, coord: "", word: "", display: `Swap ${out.length}`, score: 0, total: p.score, kind: "swap", tiles: [] });
    U.swapSel.clear();
    U.overlay = null;
    S("swap");
    GM.endTurn(false);
  }
}
function menuSheet(g) {
  const { G, prefs: pf } = U, set = (k, v) => {
    pf[k] = v;
    savePrefs();
  };
  const flip = (k, d) => () => set(k, !(pf[k] ?? d));
  const canTB = !!GM.canTakeBack?.();
  const tabs = {
    game: [
      ...G && !G.over && U.mode === "solo" ? [["takeback", "Undo move", "go", null, () => {
        U.overlay = null;
        GM.takeBack?.();
      }, canTB, g.kind === "desk" ? "Ctrl+Z" : ""]] : [],
      ["coach", "Coach", "seg"],
      ["hint", "Show tips again", "go", null, () => {
        U._coach = 0;
        set("coachReplay", true);
        U.overlay = null;
        K.say?.("Tips will show again");
      }],
      ["confirm", "Confirm pass", "switch", pf.confirmPass ?? true, flip("confirmPass", true)],
      ...solo() ? [["speed", "Fast Purl", "switch", !!pf.fastPurl, flip("fastPurl", false)]] : [],
      ...!solo() ? [["skip", "Skip hand-off screens", "switch", !!pf.skipHandoff, flip("skipHandoff", false)]] : [],
      ...g.kind === "desk" ? [["keyboard", "Keyboard", "go", null, () => {
        U.keysFrom = "menu";
        U.overlay = "keys";
      }]] : [],
      ["book", "Rules", "go", null, () => {
        U.overlay = null;
        go("rules");
      }],
      ["bag", "Shop", "go", null, () => {
        U.overlay = null;
        U.shopFrom = U.G ? "game" : "title";
        go("shop");
      }],
      ...G && !G.over && GM.humanTurn() ? [["flag", GM.armed("resign") ? "Tap again to resign" : "Resign", "danger", null, () => {
        if (GM.armed("resign")) {
          G.confirm = null;
          U.overlay = null;
          S("confirm");
          GM.recallAll();
          GM.finish(-1, G.turn);
        } else {
          G.confirm = { what: "resign", at: U.T };
          S("tap");
        }
      }]] : [],
      ["back", "Quit to title", "go", null, () => {
        U.G = null;
        U.overlay = null;
        go("title");
      }]
    ],
    sound: [
      ["sfx", "Sound effects", "switch", pf.sfx ?? true, flip("sfx", true)],
      ["music", "Music", "switch", pf.music ?? true, flip("music", true)],
      ["volume", "Volume", "vol"]
    ],
    board: [
      ["grid", "Coordinates", "switch", pf.coords ?? true, flip("coords", true)],
      ["points", "Tile points", "switch", pf.points ?? true, flip("points", true)],
      ["contrast", "High-contrast squares", "switch", !!pf.contrast, flip("contrast", false)],
      ["sortAZ", "Auto-sort rack", "switch", !!pf.autoSort, flip("autoSort", false)],
      ...g.kind === "port" ? [["hand", "Left-handed", "switch", pf.hand === "left", () => set("hand", pf.hand === "left" ? "right" : "left")]] : [],
      ["text", "Large text", "switch", !!pf.big, flip("big", false)],
      ["motion", "Reduce motion", "switch", calm(), () => set("motion", calm() ? "full" : "reduced")]
    ]
  };
  const tab = tabs[U._hmtab] ? U._hmtab : U._hmtab = "game", rows = tabs[tab];
  const most = Math.max(...Object.values(tabs).map((t) => t.length)), rh = 48;
  const C0 = sheet("h_mn", g, 420, 72 + 48 + most * rh, "Menu");
  const t = seg("h_mnt", C0.x, C0.y, C0.w, 36, [["game", "Game"], ["sound", "Sound"], ["board", "Display"]], tab);
  if (t) {
    U._hmtab = t;
    S("tap");
  }
  const cw = C0.w, top = C0.y + 44, rh2 = Math.max(40, Math.min(rh, (C0.h - 44) / rows.length));
  rows.forEach(([ic, label, kind, val, fn, on = true, hint = ""], k) => {
    const x = C0.x, y = top + k * rh2;
    const col = kind === "danger" ? tk.error : tk.text, tap = kind === "go" || kind === "danger" || kind === "switch";
    const row = B(`h_mnr_${tab}${k}`, `${pos(x - 8, y, cw + 16, rh2)} border-bottom:1px solid ${tk.line}; border-radius:6px; background-image:${icon(ic, col)}; background-repeat:no-repeat; background-size:20px 20px; background-position:8px center; padding-left:40px; display:flex; align-items:center; color:${col}; ${F(16, 500)} white-space:nowrap; overflow:hidden; cursor:${tap && on ? "pointer" : "default"}; opacity:${on ? 1 : 0.38}; ${on ? "" : "pointer-events:none;"} z-index:42; transition:background-color 120ms; ${tap && on ? `&:hover { background-color:${tk.surface2}; } &:active { background-color:${tk.surface3}; }` : ""} ${A()}`, label, true);
    if (kind === "switch") {
      if (sw(`h_mns_${tab}${k}`, x + cw - 40, y + (rh2 - 24) / 2, val) || hit(row)) {
        fn();
        S("tap");
      }
    } else if (kind === "seg") {
      const v = seg("h_mnc", x + cw - 196, y + (rh2 - 32) / 2, 196, 32, [["every", "Every"], ["miss", "Misses"], ["after", "After"]], pf.coach ?? "miss");
      if (v) {
        set("coach", v);
        S("tap");
      }
    } else if (kind === "vol") {
      const cur = Math.max(1, Math.min(5, Math.round((pf.volume ?? 0.8) * 5)));
      const v = seg("h_mnv", x + cw - 200, y + (rh2 - 32) / 2, 200, 32, [1, 2, 3, 4, 5].map((n) => [n, String(n * 20)]), cur);
      if (v) {
        set("volume", v / 5);
        K.applySound?.();
        S("pick");
      }
    } else {
      if (hint)
        txt(`h_mnh_${tab}${k}`, x + cw - 92, y + (rh2 - 20) / 2, 64, 20, hint, `text-align:right; color:${tk.text3}; ${F(12, 500)}`, 43);
      if (kind === "go")
        B(`h_mnv_${tab}${k}`, `${pos(x + cw - 20, y + (rh2 - 20) / 2, 20, 20)} background-image:${icon("chevronRight", tk.text3)}; background-size:20px 20px; pointer-events:none; z-index:43; opacity:${on ? 1 : 0.38}; ${A()}`);
      if (hit(row) && on) {
        if (kind === "go")
          S("tap");
        fn();
      }
    }
  });
}
function keysSheet(g) {
  const list = U.TXT?.KEYS || [["Click a square", "Set the arrow; again to turn it"], ["A–Z", "Lay that letter at the arrow"], ["Shift + letter", "Lay the blank as that letter"], ["Backspace", "Lift the last tile"], ["Enter", "Play"], ["Esc", "Recall all, close a sheet"], ["Up", "Shuffle"], ["Down", "Recall"], ["Space", "Turn the arrow"]];
  const C0 = sheet("h_ky", g, 480, list.length * 36 + 72, "Keyboard");
  list.forEach(([k, d], j) => {
    const y = C0.y + j * 36, kw = Math.min(140, C0.w * 0.38);
    txt("h_kyk" + j, C0.x, y + 4, Math.min(kw, 16 + String(k).length * 8), 24, k, `text-align:center; border:1px solid ${tk.lineStrong}; border-bottom-width:2px; border-radius:6px; background:${tk.surface2}; ${F(12, 600)} line-height:20px; padding:0 6px;`, 42);
    txt("h_kyd" + j, C0.x + kw + 12, y + 6, C0.w - kw - 12, 20, d, `color:${tk.text2}; ${F(14)}`, 42);
  });
}
function movesSheet(g) {
  const pl = P(), f = U.movesFor === 0 || U.movesFor === 1 ? U.movesFor : null;
  const all = moveList(), ms = f == null ? all : all.filter((m) => m.k === f);
  const C0 = sheet("h_mv", g, 520, g.H * 0.85, f == null ? "Moves" : pl[f]?.name === "You" ? "Your moves" : `${pl[f]?.name ?? "Player"}'s moves`);
  const v = seg("h_mvf", C0.x, C0.y, Math.min(320, C0.w), 32, [["all", "All"], [0, pl[0]?.name ?? "You"], [1, pl[1]?.name ?? "Purl"]], f == null ? "all" : f);
  if (v !== undefined) {
    U.movesFor = v === "all" ? null : v;
    S("tap");
  }
  const y0 = C0.y + 44, n = Math.max(1, Math.floor((C0.h - 44) / 32));
  if (!ms.length)
    txt("h_mve", C0.x, y0, C0.w, 20, "No moves yet.", `color:${tk.text3}; ${F(14)}`, 42);
  if (ms.length > n)
    txt("h_mvm", C0.x, C0.y - 22, C0.w, 16, `latest ${n} of ${ms.length}`, `text-align:right; color:${tk.text3}; ${F(12)}`, 42);
  moveRows(C0.x, y0, C0.w, 32, ms.slice(-n), "h_mvr", 42, tapMove);
}
function meaningSheet(g) {
  const d = U.G.def;
  if (!d) {
    U.overlay = null;
    return;
  }
  const C0 = sheet("h_me", g, 380, 260, d.word);
  B("h_med", `${pos(C0.x, C0.y, C0.w, C0.h - 30)} color:${tk.text}; ${F(16)} white-space:normal; overflow:hidden; pointer-events:none; z-index:42; ${A()}`, d.text || "Looking it up…");
  let hk = null;
  try {
    hk = GM.hooks?.(d.word);
  } catch {}
  if (!hk && ready()) {
    const L0 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    hk = { front: [...L0].filter((c) => isWord(c + d.word)).join(""), back: [...L0].filter((c) => isWord(d.word + c)).join("") };
  }
  if (hk)
    txt("h_meh", C0.x, C0.y + C0.h - 22, C0.w, 20, `Front hooks: ${[...hk.front || ""].join(", ") || "none"} · Back hooks: ${[...hk.back || ""].join(", ") || "none"}`, `color:${tk.text2}; ${F(12)}`, 42);
}
function cribSheet(g) {
  const two = U.TXT?.TWO || "AA AB AD AE AG AH AI AL AM AN AR AS AT AW AX AY BA BE BI BO BY DE DO ED EF EH EL EM EN ER ES ET EX FA FE GO HA HE HI HM HO ID IF IN IS IT JO KA KI LA LI LO MA ME MI MM MO MU MY NA NE NO NU OD OE OF OH OI OM ON OP OR OS OW OX OY PA PE PI RE SH SI SO TA TI TO UH UM UN UP US UT WE WO XI XU YA YE YO".split(" ");
  const list = (Array.isArray(two) ? two : String(two).split(/\s+/)).filter(Boolean).map((w) => String(w).toUpperCase());
  const cols = 6, rows = Math.ceil(list.length / cols);
  const C0 = sheet("h_cb", g, 420, rows * 32 + 96, "Two-letter words");
  const rk = GM.viewerOf ? GM.viewerOf().rack : P()[0].rack, last = U.G.last?.word || "";
  const can = (w) => {
    const a = rk.slice();
    for (const c of w) {
      let i = a.indexOf(c);
      if (i < 0)
        i = a.indexOf("?");
      if (i < 0)
        return false;
      a.splice(i, 1);
    }
    return true;
  };
  const cw = C0.w / cols, ch = Math.min(32, (C0.h - 24) / rows);
  txt("h_cbl", C0.x, C0.y, C0.w, 18, "Gold: playable from your rack · green dot: hooks the last word", `color:${tk.text2}; ${F(12)}`, 42);
  list.forEach((w, k) => {
    const x = C0.x + k % cols * cw, y = C0.y + 24 + Math.floor(k / cols) * ch, p = can(w), hk = last && ready() && (isWord(w[0] + last) || isWord(last + w[1]));
    txt("h_cbw" + k, x, y, cw - 6, ch - 4, w, `text-align:center; border:1px solid ${tk.line}; border-radius:6px; background:${tk.surface2}; color:${p ? tk.accent : tk.text}; ${F(14, 600)} line-height:${r(ch - 6)}px; letter-spacing:.06em;`, 42);
    if (hk)
      B("h_cbd" + k, `${pos(x + cw - 14, y + 4, 4, 4)} border-radius:2px; background:${tk.success}; pointer-events:none; z-index:43; ${A()}`);
  });
}
function drawTip(g) {
  const ts = U._htips;
  if (!ts || U.overlay || pointer.down) {
    U._htip = null;
    return;
  }
  const px = pointer.x, py = pointer.y, t = ts.find((q) => px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h);
  if (!t) {
    U._htip = null;
    return;
  }
  if (U._htip?.text !== t.text)
    U._htip = { text: t.text, at: U.T };
  if (U.T - U._htip.at < 0.45)
    return;
  const w = Math.min(320, 24 + t.text.length * 7.2), above = t.y > g.H / 2;
  const lo = g.side && t.x >= g.side.x ? g.side.x : 8, x = Math.max(lo, Math.min(g.W - RAIL - w - 8, t.x + t.w / 2 - w / 2)), y = above ? t.y - 36 : t.y + t.h + 6;
  txt("h_tip", x, y, w, 28, t.text, `text-align:center; background:${tk.surface3}; border:1px solid ${tk.lineStrong}; border-radius:6px; ${F(12, 500)} line-height:26px; padding:0 10px;`, 60);
}
export function drawHud(L, human) {
  sync();
  if (!U.G)
    return;
  const g = geo(L);
  U.hudGeo = g;
  U._htips = g.kind === "desk" && !pointer.touch ? [] : null;
  hudRow(g);
  actions(g, human);
  tools(g, human);
  const kb = U.KB?.lexi?.keys ?? U.KB?.["lexi/keys"];
  if (g.kind === "desk" && kb?.ctrl?.held && kb?.z?.pressed && GM.canTakeBack?.())
    GM.takeBack?.();
  drawTip(g);
  if (g.kind === "desk")
    sideColumn(g);
  else
    strip(g);
  if (U.overlay === "moves")
    movesSheet(g);
  else if (U.overlay === "meaning")
    meaningSheet(g);
  else if (U.overlay === "crib")
    cribSheet(g);
  U._hanim = "";
}
export function drawBag(L) {
  sync();
  bagSheet(geo(L));
  U._hanim = "";
}
export function drawMenu(L) {
  sync();
  menuSheet(geo(L));
  U._hanim = "";
}
export function drawKeys(L) {
  sync();
  keysSheet(geo(L));
  U._hanim = "";
}
export function drawToast(L) {
  sync();
  if (!U.overlay || !U.G)
    return;
  const t = toastNow();
  if (!t)
    return;
  const sh = U._hsheet;
  if (!sh || sh.T !== U.T)
    return;
  chipRow("h_tov" + r(t.at * 100), { x: sh.x + 8, y: sh.y + 10, w: sh.w - 68, h: 36 }, t.bad ? tk.error : tk.accent, t.text, "", false, 60);
}
export function drawPurlSay() {}
