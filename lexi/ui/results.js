import * as NET from "../net/client.js";
import * as K from "./core.js";
import { N, PREMIUM, VALUES } from "../rules.js";
import * as GM from "./game.js";
const { U, B, r } = K;
const tk = () => K.TK;
const PREM_INK = { TW: "#FFFFFF", DW: "#6A2414", TL: "#FFFFFF", DL: "#173E60" };
const EASE = K.EASE;
const LH = { 11: 14, 12: 16, 14: 20, 16: 22, 20: 26, 28: 34, 32: 38, 40: 44 };
const sans = () => K.SANS();
const serif = () => K.SERIF();
const ft = (size, w = 400) => `font:${w} ${size}px/${LH[size] || Math.round(size * 1.35)}px ${sans()}; font-variant-numeric:tabular-nums;`;
const cap = () => `${ft(11, 600)} text-transform:uppercase; letter-spacing:.06em;`;
const reduced = () => U.prefs?.motion === "reduced";
const snd = (n) => {
  try {
    K.S?.(n);
  } catch {}
};
const ico = (name, color, size = 20) => K.icon(name, color, size, name === "star");
function geo() {
  const L = K.lay ? K.lay() : {};
  const W = canvas.width, H = canvas.height, RAIL = 48;
  const railTop = H / 2 - 180, railBot = H / 2 + 190;
  if (L && L.kind && L.cell && L.bx !== undefined) {
    const board = L.board || L.cell * N;
    return { ...L, W, H, board, railTop: L.railTop ?? railTop, railBot: L.railBot ?? railBot, RAIL };
  }
  if (W / H < 0.8) {
    const cell = Math.floor((W - RAIL - 8) / N);
    return { kind: "port", W, H, cell, board: cell * N, bx: 4, by: 48, gut: 0, coords: false, railTop, railBot, RAIL };
  }
  const pad = H < 500 ? 4 : 8;
  let gut = Math.floor((H - 2 * pad) / N) >= 40 ? H < 900 ? 14 : 16 : 0;
  let cell = Math.floor((H - 2 * pad - gut) / N);
  const sideOf = (c) => W - RAIL - 8 - (pad + gut + c * N + 24);
  while (cell > 12 && sideOf(cell) < 300)
    cell--;
  if (cell < 40)
    gut = 0;
  const board = cell * N;
  let bx = pad + gut;
  const sw = Math.min(480, sideOf(cell));
  const group = gut + board + 24 + sw, room = W - RAIL - 16;
  if (group < room)
    bx = Math.round(8 + (room - group) / 2) + gut;
  return {
    kind: H < 500 ? "land" : "desk",
    W,
    H,
    cell,
    board,
    bx,
    by: pad + gut,
    gut,
    coords: cell >= 40,
    railTop,
    railBot,
    RAIL,
    side: { x: bx + board + 24, y: pad, w: sw, h: H - 2 * pad }
  };
}
let CLIP = null;
function P(key, x, y, w, h, style, text = "", press = false) {
  let clip = "";
  if (CLIP) {
    if (y + h <= CLIP.y0 || y >= CLIP.y1)
      return null;
    const t = Math.max(0, CLIP.y0 - y), b = Math.max(0, y + h - CLIP.y1);
    if (t || b)
      clip = `clip-path:inset(${r(t)}px 0 ${r(b)}px 0);`;
  }
  return B(key, `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${r(w)}px; height:${r(h)}px; box-sizing:border-box; ${style} ${clip}`, text, press);
}
function bt(key, x, y, w, h, label, kind = "secondary", enabled = true, iconName = null) {
  const T = tk();
  const look = {
    primary: `background:${T.accent}; color:${T.onAccent}; border:1px solid ${T.accent}; &:hover { background:${T.accentHover}; } &:active { background:${T.accentPress}; transform:scale(.97); }`,
    secondary: `background:${T.surface2}; color:${T.text}; border:1px solid ${T.line}; &:hover { background:${T.surface3}; border-color:${T.lineStrong}; } &:active { background:${T.surface3}; transform:scale(.97); }`,
    ghost: `background:transparent; color:${T.text2}; border:1px solid transparent; &:hover { background:${T.surface2}; color:${T.text}; } &:active { background:${T.surface3}; transform:scale(.97); }`,
    icon: `background:transparent; color:${T.text}; border:1px solid transparent; &:hover { background:${T.surface2}; } &:active { background:${T.surface3}; transform:scale(.94); }`
  }[kind];
  const iconCss = iconName ? `background-image:${ico(iconName, kind === "primary" ? T.onAccent : T.text, 20)}; background-repeat:no-repeat; background-size:20px; background-position:${label ? "14px center" : "center"}; padding-left:${label ? 40 : 0}px;` : "";
  const b = P(key, x, y, w, h, `${look} ${iconCss} border-radius:8px; ${ft(16, 600)} display:flex; align-items:center; justify-content:center; white-space:nowrap; cursor:pointer; transition:background ${120}ms ${EASE}, transform ${120}ms ${EASE}; z-index:40; ${enabled ? "" : "opacity:.38; pointer-events:none;"}`, label, true);
  return !!(enabled && b?.press?.released);
}
function tl(key, x, y, s, l, blank, state = "board", z = 12) {
  const T = tk();
  if (!CLIP && typeof K.tile === "function") {
    K.tile(key, x, y, s, l || "", blank, reduced() ? "" : `animation:rtin ${180}ms ${EASE} both; @keyframes rtin { from { opacity:0; transform:scale(.9) } to { opacity:1; transform:none } }`, z, false, state === "board" ? "rack" : state);
    return;
  }
  const ghost = state === "ghost";
  const ring = { ok: T.success, bad: T.error, last0: T.p0, last1: T.p1 }[state];
  const rad = Math.max(3, r(s * 0.12));
  const face = ghost ? `background:rgba(63,178,127,.25); border:1px dashed ${T.success};` : `background:${state === "pending" ? T.tilePending : T.tile}; border-bottom:1px solid ${T.tileEdge}; box-shadow:${ring ? `inset 0 0 0 2px ${ring}, ` : blank ? `inset 0 0 0 1px ${T.tileEdge}, ` : ""}inset 0 -2px 0 rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.55);`;
  const letter = blank ? String(l || "").toLowerCase() : l || "";
  P(key, x, y, s, s, `${face} border-radius:${rad}px; color:${ghost ? T.success : T.tileInk}; font:${blank ? "italic " : ""}600 ${r(s * 0.58)}px/${r(s * 0.94)}px ${serif()}; text-align:center; z-index:${z}; ${reduced() ? "" : `animation:rtin ${180}ms ${EASE} both; @keyframes rtin { from { opacity:0; transform:scale(.9) } to { opacity:1; transform:none } }`}`, letter);
  if (!blank && !ghost && s >= 18 && l)
    P(key + "v", x + s * 0.55, y + s * 0.62, s * 0.38, s * 0.3, `color:${T.tileVal}; font:600 ${Math.max(6, r(s * 0.24))}px/${r(s * 0.3)}px ${sans()}; text-align:right; z-index:${z + 1}; pointer-events:none;`, String(VALUES[l] ?? ""));
}
const GRADE = (T) => ({ Best: T.success, Good: T.success, Slip: T.accent, Miss: T.error });
function gradeOf(m) {
  if (m.grade)
    return m.grade;
  if (m.n !== undefined)
    return m.n >= 5 ? "Best" : m.n >= 4 ? "Good" : m.n >= 3 ? "Slip" : "Miss";
  if (m.best && m.lost !== undefined)
    return m.lost <= 0 ? "Best" : m.lost <= 5 || m.score >= m.best.score * 0.9 ? "Good" : m.lost <= 15 ? "Slip" : "Miss";
  return "";
}
function movesOf(G) {
  if (G._rmoves && G._rmovesN === (G.moves?.length ?? -1))
    return G._rmoves;
  let list;
  if (Array.isArray(G.moves) && G.moves.length) {
    list = G.moves.map((m) => ({ ...m, kind: m.kind || "play", score: m.score || 0 }));
  } else if (!(G.review || []).length && (G.log || []).length) {
    const nm = (G.players || []).map((p) => p.name);
    list = G.log.slice().reverse().map((e) => {
      const kind = /^swapped/.test(e.word) ? "swap" : /^passed/.test(e.word) ? "pass" : /resign/.test(e.word) ? "resign" : "play";
      return { by: Math.max(0, nm.indexOf(e.by)), kind, word: e.word, display: e.word, score: e.total || 0, bingo: e.bingo, tiles: null };
    });
  } else {
    list = (G.review || []).map((e) => ({
      by: e.by,
      kind: "play",
      word: e.word,
      display: e.word,
      score: e.score,
      n: e.n,
      best: e.best,
      lost: e.best ? Math.max(0, e.best.score - e.score) : 0,
      tiles: null
    }));
  }
  const tot = [0, 0];
  list.forEach((m, k) => {
    m.idx = k;
    if (m.lost === undefined && m.best)
      m.lost = Math.max(0, (m.best.score || 0) - m.score);
    m.g = gradeOf(m);
    tot[m.by] = (tot[m.by] || 0) + (m.kind === "play" ? m.score : 0);
    m.run = tot[m.by];
  });
  G._rmoves = list;
  G._rmovesN = G.moves?.length ?? -1;
  return list;
}
const idxOf = (t) => typeof t === "number" ? t : t?.i;
function boardAfter(G, M, k) {
  if (k >= M.length - 1)
    return G.board;
  const b = G.board.slice();
  for (let j = M.length - 1;j > k; j--)
    for (const t of M[j].tiles || []) {
      const i = idxOf(t);
      if (i >= 0)
        b[i] = null;
    }
  return b;
}
const nameOf = (G, by) => G.players?.[by]?.name || (by ? "Purl" : "You");
const disp = (m) => m.kind === "pass" ? "Passed" : m.kind === "swap" ? "Swapped" : m.kind === "resign" ? "Resigned" : m.display || m.word || "";
function drawBoard(L, G, M, sel) {
  const T = tk(), c = L.cell, s = c - 1, { bx, by } = L;
  const desk = L.kind === "desk";
  B("rbwell", `position:absolute; left:${bx - 1}px; top:${by - 1}px; width:${L.board + 1}px; height:${L.board + 1}px; box-sizing:border-box; border-left:1px solid ${T.board}; border-top:1px solid ${T.board}; border-radius:${desk ? 4 : 3}px; background-color:${T.cell}; background-image:repeating-linear-gradient(90deg, transparent 0 ${s}px, ${T.board} ${s}px ${c}px), repeating-linear-gradient(180deg, transparent 0 ${s}px, ${T.board} ${s}px ${c}px); z-index:2;`);
  if (L.coords)
    for (let k = 0;k < N; k++) {
      B("rcx" + k, `position:absolute; left:${bx + k * c}px; top:${by - L.gut}px; width:${s}px; height:${L.gut}px; ${cap()} font-size:10px; line-height:${L.gut}px; text-align:center; color:${T.text3}; z-index:2;`, "ABCDEFGHIJKLMNO"[k]);
      B("rcy" + k, `position:absolute; left:${bx - L.gut - 2}px; top:${by + k * c}px; width:${L.gut}px; height:${s}px; ${cap()} font-size:10px; line-height:${s}px; text-align:center; color:${T.text3}; z-index:2;`, String(k + 1));
    }
  const m = sel >= 0 ? M[sel] : null;
  const shown = m ? boardAfter(G, M, sel) : G.board;
  const own = new Map;
  if (m)
    for (const t of m.tiles || [])
      own.set(idxOf(t), m.by ? "last1" : "last0");
  else if (G.lastMove?.tiles)
    for (const t of G.lastMove.tiles)
      own.set(idxOf(t), G.lastMove.who ?? G.lastMove.by ? "last1" : "last0");
  else if (G.last?.placed)
    for (const i of G.last.placed)
      own.set(i, G.last.by ? "last1" : "last0");
  const ghost = new Map;
  if (m && m.best?.tiles && m.g !== "Best")
    for (const t of m.best.tiles) {
      const i = idxOf(t);
      if (i >= 0 && !own.has(i) && !shown[i])
        ghost.set(i, t);
    }
  for (let i = 0;i < N * N; i++) {
    const x = bx + i % N * c, y = by + Math.floor(i / N) * c, cell = shown[i];
    if (cell) {
      tl("rb" + i, x, y, s, cell.l, cell.blank, own.get(i) || "board", 6);
      continue;
    }
    if (ghost.has(i)) {
      const t = ghost.get(i);
      tl("rg" + i, x, y, s, typeof t === "object" ? t.l : "", typeof t === "object" && t.blank, "ghost", 6);
      continue;
    }
    const p = PREMIUM[i];
    if (i === 112) {
      B("rp" + i, `position:absolute; left:${x}px; top:${y}px; width:${s}px; height:${s}px; background:${T.dw} ${ico("star", PREM_INK.DW, 24)} center/${r(s * 0.6)}px no-repeat; border-radius:3px; z-index:3;`);
      continue;
    }
    if (!p)
      continue;
    const two = c >= 44, fs = two ? Math.max(8, r(c * 0.2)) : Math.max(7, r(c * 0.36));
    const label = c < 16 ? "" : two ? { TW: `TRIPLE
WORD`, DW: `DOUBLE
WORD`, TL: `TRIPLE
LETTER`, DL: `DOUBLE
LETTER` }[p] : p;
    B("rp" + i, `position:absolute; left:${x}px; top:${y}px; width:${s}px; height:${s}px; background:${T[p.toLowerCase()]}; color:${PREM_INK[p]}; border-radius:3px; display:flex; align-items:center; justify-content:center; text-align:center; white-space:pre-line; font:600 ${fs}px/${r(fs * 1.1)}px ${sans()}; letter-spacing:${two ? ".04em" : "0"}; z-index:3;`, label);
  }
}
function resState(G) {
  if (!G._res)
    G._res = { sel: -1, scroll: 0, vel: 0, held: false, y0: 0, s0: 0, moved: 0, lastY: 0 };
  return G._res;
}
function headline(G) {
  const res = G.result;
  if (U.mode === "pass")
    return res === -1 ? "Draw" : `${nameOf(G, res)} won`;
  return res === 0 ? "You won" : res === -1 ? "Draw" : U.mode === "online" ? `${G.players[1].name} won` : "Purl won";
}
function subline(G) {
  const [a, b] = G.players, mode = U.mode === "online" ? `Online · rating ${Math.round(G.net?.r ?? 1200)} → ${Math.round(G.net?.newR ?? G.net?.r ?? 1200)}` : U.mode === "pass" ? "Pass & Play" : U.mode === "daily" ? "Daily tiles" : `Solo vs Purl · ${String(U.level || "normal").replace(/^./, (q) => q.toUpperCase())}`;
  if (G.left)
    return `${nameOf(G, G.resigned)} left · ${mode}`;
  if (G.resigned >= 0)
    return `${nameOf(G, G.resigned)} resigned · ${mode}`;
  const d = Math.abs(a.score - b.score);
  return `${d ? `By ${d} point${d === 1 ? "" : "s"}` : `Level at ${a.score}`} · ${mode}`;
}
export function pageResults() {
  const G = U.G, T = tk(), L = geo(), { W, H } = L, R = resState(G);
  const M = movesOf(G);
  const t = U.T - (G.endAt || 0), fresh = t < 1.2 && !reduced();
  B("rbg", `position:absolute; left:0; top:0; width:${W}px; height:${H}px; background:${T.bg}; z-index:0;`);
  if (R.sel >= M.length)
    R.sel = M.length - 1;
  drawBoard(L, G, M, R.sel);
  const port = L.kind === "port";
  const ah = port ? 48 : L.kind === "land" ? 40 : 44;
  let top, panel, act;
  const sf = L.safe || (K.safe ? K.safe() : { l: 0, t: 0, r: 0, b: 0 });
  if (port) {
    const x0 = 8 + sf.l, wAll = W - 16 - sf.l - sf.r, ay = H - sf.b - 8 - ah;
    const aw = ay >= L.railBot ? wAll : W - L.RAIL - 16 - sf.l;
    top = { x: x0, y: 2 + sf.t, w: wAll, h: 44 };
    act = { x: x0, y: ay, w: aw, h: ah };
    panel = { x: x0, y: L.by + L.board + 12, w: W - L.RAIL - 16 - sf.l, h: 0 };
    panel.h = Math.max(0, act.y - 8 - panel.y);
  } else {
    const sd = L.side || { x: L.bx + L.board + 24, y: 8, w: 400, h: H - 16 };
    top = { x: sd.x, y: sd.y, w: sd.w, h: 44 };
    act = { x: sd.x, y: Math.min(sd.y + sd.h, H - sf.b - 8) - ah, w: sd.w, h: ah };
    panel = { x: sd.x, y: top.y + top.h + 8, w: sd.w, h: 0 };
    panel.h = act.y - 12 - panel.y;
  }
  const sel = R.sel, m = sel >= 0 ? M[sel] : null;
  if (m) {
    B("rtopbar", `position:absolute; left:${top.x}px; top:${top.y}px; width:${top.w}px; height:${top.h}px; background:${T.surface}; border:1px solid ${T.line}; border-radius:10px; z-index:30;`);
    if (bt("rprev", top.x + 2, top.y + 2, 40, 40, "", "icon", sel > 0, "chevronLeft")) {
      R.sel = sel - 1;
      snd("slide");
    }
    if (bt("rnext", top.x + 44, top.y + 2, 40, 40, "", "icon", sel < M.length - 1, "chevronRight")) {
      R.sel = sel + 1;
      snd("slide");
    }
    const who = nameOf(G, m.by);
    B("rtopl", `position:absolute; left:${top.x + 98}px; top:${top.y}px; width:${top.w - 98 - 46}px; height:${top.h}px; ${ft(14, 600)} line-height:${top.h}px; color:${T.text}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:31;`, `${sel + 1}/${M.length} · ${who} · ${m.coord ? m.coord + " " : ""}${disp(m)}${m.kind === "play" ? ` +${m.score}` : ""}`);
    B("rtopdot", `position:absolute; left:${top.x + 86}px; top:${top.y + 19}px; width:6px; height:6px; border-radius:3px; background:${m.by ? T.p1 : T.p0}; z-index:31;`);
    if (bt("rclose", top.x + top.w - 42, top.y + 2, 40, 40, "", "icon", true, "close")) {
      R.sel = -1;
      snd("back");
    }
  } else {
    B("rhead", `position:absolute; left:${top.x + 4}px; top:${top.y}px; width:${top.w - 8}px; height:26px; ${ft(port ? 20 : 28, 700)} line-height:${port ? 26 : 30}px; color:${T.text}; white-space:nowrap; z-index:30; ${fresh ? `animation:rhin ${250}ms ${EASE} both; @keyframes rhin { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:none } }` : ""}`, headline(G));
    B("rsub", `position:absolute; left:${top.x + 4}px; top:${top.y + (port ? 26 : 30)}px; width:${top.w - 8}px; height:16px; ${ft(12)} color:${T.text2}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:30;`, subline(G));
  }
  const k = U.KB?.lexi?.keys, settled = t > 0.6;
  let rematchKey = false;
  if (k && settled) {
    const fwd = k.right?.pressed || k.period?.pressed, bwd = k.left?.pressed || k.comma?.pressed;
    if (M.length) {
      const sh = !!k.shift?.held, first = k.home?.pressed || sh && bwd, last = k.end?.pressed || sh && fwd;
      if (first) {
        if (R.sel !== 0) {
          R.sel = 0;
          snd("slide");
        }
      } else if (last) {
        if (R.sel !== M.length - 1) {
          R.sel = M.length - 1;
          snd("slide");
        }
      } else if (fwd && R.sel < M.length - 1) {
        R.sel = R.sel + 1;
        snd("slide");
      } else if (bwd && R.sel !== 0) {
        R.sel = R.sel < 0 ? M.length - 1 : R.sel - 1;
        snd("slide");
      }
      if (k.esc?.pressed && R.sel >= 0) {
        R.sel = -1;
        snd("back");
      }
      if (R.sel !== R.kSel) {
        R.kSel = R.sel;
        if (fwd || bwd || first || last)
          R.follow = true;
      }
    }
    rematchKey = !!k.enter?.pressed;
  }
  const pw = panel.w, gap = 12;
  const blocks = [];
  blocks.push({ h: port ? 92 : 104, draw: (y) => drawScores(G, panel.x, y, pw, port ? 92 : 104, t) });
  const racks = endRacks(G);
  if (racks.length)
    blocks.push({ h: 20 + 30, draw: (y) => drawRacks(racks, panel.x, y, pw) });
  if (U.mode !== "pass" && G.botLine)
    blocks.push({ h: 48, draw: (y) => drawPurl(G, panel.x, y, pw) });
  blocks.push({ h: 64, draw: (y) => drawStatTiles(G, M, panel.x, y, pw) });
  if (M.length >= 2) {
    const ch = port || L.kind === "land" ? 128 : 160;
    blocks.push({ h: ch, draw: (y) => drawChart(G, M, R, panel.x, y, pw, ch) });
  }
  const rows = M.filter((q) => U.mode === "pass" || q.by === 0);
  blocks.push({ h: 48 + Math.max(1, rows.length) * 52, draw: (y) => drawReview(G, M, R, rows, panel.x, y, pw) });
  const total = blocks.reduce((s, b) => s + b.h + gap, -gap);
  const maxS = Math.max(0, total - panel.h);
  const over = pointer.x >= panel.x && pointer.x <= panel.x + panel.w && pointer.y >= panel.y && pointer.y <= panel.y + panel.h;
  if (pointer.wheel && over) {
    R.scroll += pointer.wheel * 0.6;
    R.vel = 0;
  }
  const catcher = B("rcatch", `position:absolute; left:${panel.x}px; top:${panel.y}px; width:${panel.w}px; height:${panel.h}px; z-index:19;`, "", true);
  const heldNow = !!(catcher?.press?.held || R.rowHeld || pointer.down && (over || R.held));
  if (heldNow) {
    if (!R.held) {
      R.held = true;
      R.y0 = pointer.y;
      R.s0 = R.scroll;
      R.moved = 0;
      R.lastY = pointer.y;
      R.vel = 0;
    }
    const dy = pointer.y - R.y0;
    R.moved = Math.max(R.moved, Math.abs(dy));
    if (R.moved > 6) {
      R.vel = (R.lastY - pointer.y) * 60 * 0.6 + R.vel * 0.4;
      R.scroll = R.s0 - dy;
    }
    R.lastY = pointer.y;
  } else if (R.held) {
    R.held = false;
    if (R.moved <= 6)
      R.vel = 0;
  } else if (Math.abs(R.vel) > 5) {
    R.scroll += R.vel / 60;
    R.vel *= 0.92;
  } else
    R.vel = 0;
  if (R.follow && R.sel >= 0) {
    R.follow = false;
    const ri = rows.findIndex((q) => q.idx === R.sel);
    if (ri >= 0) {
      const ry = total - (48 + Math.max(1, rows.length) * 52) + 48 + ri * 52;
      if (ry < R.scroll)
        R.scroll = ry;
      else if (ry + 48 > R.scroll + panel.h)
        R.scroll = ry + 48 - panel.h;
      R.vel = 0;
    }
  }
  R.scroll = Math.max(0, Math.min(maxS, R.scroll));
  R.rowHeld = false;
  CLIP = { y0: panel.y, y1: panel.y + panel.h };
  let y = panel.y - R.scroll;
  blocks.forEach((b, bi) => {
    R.bi = fresh ? bi : -1;
    b.draw(y);
    y += b.h + gap;
  });
  CLIP = null;
  if (maxS > 0) {
    const th = Math.max(24, panel.h * panel.h / total), ty = panel.y + (panel.h - th) * (R.scroll / maxS);
    B("rthumb", `position:absolute; left:${panel.x + panel.w + 3}px; top:${r(ty)}px; width:3px; height:${r(th)}px; border-radius:2px; background:${T.lineStrong}; z-index:25;`);
    if (R.scroll < maxS - 1)
      B("rfade", `position:absolute; left:${panel.x}px; top:${panel.y + panel.h - 1}px; width:${panel.w}px; height:1px; background:${T.line}; z-index:25;`);
  }
  B("ractbg", `position:absolute; left:${port ? 0 : act.x}px; top:${act.y - 8}px; width:${port ? W : act.w}px; height:${port ? H - act.y + 8 : ah + 16}px; background:${T.bg}; z-index:35;`);
  const gw = port ? 76 : 88, sw2 = port ? 112 : 124, pwid = Math.min(port ? 999 : 180, act.w - gw - sw2 - 16);
  const px = act.x + act.w - pwid, sx = px - 8 - sw2, gx = sx - 8 - gw;
  if (bt("rtitle", gx, act.y, gw, ah, "Title", "ghost")) {
    snd("back");
    U.G = null;
    K.go("title");
    return;
  }
  if (bt("rnew", sx, act.y, sw2, ah, "New game", "secondary")) {
    snd("tap");
    K.go("modes");
    return;
  }
  if (bt("rmatch", px, act.y, pwid, ah, pwid >= 150 && !port ? "Rematch · Enter" : "Rematch", "primary") || rematchKey) {
    snd("confirm");
    if (U.mode === "online") {
      NET.queue(true);
      K.go("queue");
      return;
    }
    GM.newGame(U.mode, U.level);
  }
}
function anim(R0) {
  const bi = U.G?._res?.bi ?? -1;
  return bi >= 0 ? `animation:rbin ${250}ms ${EASE} ${bi * 40}ms both; @keyframes rbin { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:none } }` : "";
}
function endRacks(G) {
  const out = [];
  if (Array.isArray(G.endMath)) {
    for (const e of G.endMath)
      if (e.left?.length)
        out.push({ name: e.name, left: e.left, pts: e.pts });
  } else
    G.players.forEach((p, k) => {
      if (p.rack?.length && (U.mode === "pass" || k === 1))
        out.push({ name: p.name, left: p.rack, pts: -p.rack.reduce((s, l) => s + (VALUES[l] || 0), 0) });
    });
  return out.slice(0, 2);
}
function drawScores(G, x, y, w, h, t) {
  const T = tk(), cw = (w - 8) / 2;
  G.players.forEach((p, k) => {
    const cx = x + k * (cw + 8), win = G.result === k, col = k ? T.p1 : T.p0;
    P("rsc" + k, cx, y, cw, h, `background:${T.surface}; border:1px solid ${T.line}; border-radius:10px; z-index:20; ${anim()}`);
    if (win)
      P("rscb" + k, cx, y, cw, 3, `background:${col}; border-radius:10px 10px 0 0; z-index:21;`);
    P("rscn" + k, cx + 12, y + 10, cw - 24, 16, `${ft(12, 600)} color:${T.text2}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:21;`, `${p.name}${win ? " · Winner" : ""}`);
    const e = Array.isArray(G.endMath) ? G.endMath.find((q) => q.name === p.name) : null;
    const ease = reduced() ? 1 : Math.min(1, t / 0.5), shown = Math.round(p.score * (1 - Math.pow(1 - ease, 3)));
    const big = h < 100 ? 32 : 40;
    P("rscs" + k, cx + 12, y + 28, cw - 24, big + 4, `font:700 ${big}px/${big + 4}px ${sans()}; font-variant-numeric:tabular-nums; color:${col}; z-index:21;`, String(shown));
    let em = "";
    if (G.resigned === k)
      em = "Resigned";
    else if (e && e.pts)
      em = e.pts > 0 ? `+${e.pts} for going out` : `${e.pts} left on rack${e.left?.length ? ": " + e.left.join(" ") : ""}`.replace(/^-/, "−");
    else if (p.rack?.length === 0 && G.bag?.length === 0 && G.resigned < 0)
      em = "Went out";
    const pen = Array.isArray(G.clockPen) ? G.clockPen[k] || 0 : 0;
    if (pen > 0)
      em = (em ? em + " · " : "") + `−${pen} over time`;
    if (em)
      P("rsce" + k, cx + 12, y + h - 24, cw - 24, 16, `${ft(12)} color:${T.text2}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:21;`, em);
  });
}
function drawRacks(racks, x, y, w) {
  const T = tk();
  const cw = racks.length > 1 ? (w - 8) / 2 : w;
  racks.forEach((e, k) => {
    const cx = x + k * (cw + 8);
    P("rrl" + k, cx, y, cw, 16, `${cap()} color:${T.text2}; white-space:nowrap; overflow:hidden; z-index:20;`, `${e.name}'s last rack`);
    const s = Math.min(28, Math.floor((cw - 6 * 3) / 7));
    e.left.slice(0, 7).forEach((l, j) => tl(`rrt${k}_${j}`, cx + j * (s + 3), y + 20, s, l === "?" ? "" : l, l === "?", "board", 21));
  });
}
function drawPurl(G, x, y, w) {
  const T = tk();
  P("rpav", x, y + 6, 32, 32, `background:${T.p1} ${ico("bot", T.bg, 20)} center/20px no-repeat; border-radius:16px; z-index:20;`);
  P("rptx", x + 44, y, w - 44, 48, `${ft(14)} color:${T.text2}; display:flex; align-items:center; overflow:hidden; z-index:20;`, `Purl: “${G.botLine}”`);
}
function drawStatTiles(G, M, x, y, w) {
  const T = tk(), me = U.mode === "pass" ? null : 0;
  const mine = M.filter((m) => m.kind === "play" && (me === null || m.by === me));
  const words = me === null ? G.players.flatMap((p) => p.words || []) : G.players[0].words || [];
  const longest = words.reduce((a, b) => (b.word || "").length > (a?.word || "").length ? b : a, null);
  const top = mine.length ? mine.reduce((a, b) => b.score > a.score ? b : a) : words.reduce((a, b) => !a || b.score > a.score ? b : a, null);
  const bingos = mine.filter((m) => m.bingo).length;
  const items = [["Bingos", String(bingos)], ["Longest word", longest ? longest.word : "—"], ["Top move", top ? `${top.word || top.display} ${top.score}` : "—"]];
  const cw = (w - 16) / 3;
  items.forEach(([lab, val], k) => {
    const cx = x + k * (cw + 8);
    P("rst" + k, cx, y, cw, 64, `background:${T.surface}; border:1px solid ${T.line}; border-radius:10px; z-index:20; ${anim()}`);
    P("rstl" + k, cx + 10, y + 10, cw - 20, 14, `${cap()} color:${T.text2}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:21;`, lab);
    P("rstv" + k, cx + 10, y + 28, cw - 20, 26, `${ft(cw < 110 ? 16 : 20, 600)} color:${T.text}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:21;`, val);
  });
}
function drawChart(G, M, R, x, y, w, h) {
  const T = tk();
  P("rch", x, y, w, h, `background:${T.surface}; border:1px solid ${T.line}; border-radius:10px; z-index:20; ${anim()}`);
  P("rcht", x + 12, y + 10, w - 24, 14, `${cap()} color:${T.text2}; z-index:21;`, "Score race");
  const px = x + 36, py = y + 32, pw = w - 36 - 16, ph = h - 32 - 14;
  const maxT = Math.max(100, ...G.players.map((p) => p.score), ...M.map((m) => m.run || 0));
  const stepY = maxT > 500 ? 200 : 100, top = Math.ceil(maxT / stepY) * stepY;
  for (let v = 0, k = 0;v <= top; v += stepY, k++) {
    const gy = py + ph - v / top * ph;
    P("rcg" + k, px, gy, pw, 1, `background:${T.line}; z-index:21;`);
    P("rcgl" + k, x + 4, gy - 8, 28, 16, `${ft(11)} color:${T.text3}; text-align:right; z-index:21;`, String(v));
  }
  const n = M.length, X = (k) => px + (n <= 1 ? 0 : k / (n - 1) * pw), Y = (v) => py + ph - v / top * ph;
  if (R.sel >= 0)
    P("rcsel", X(R.sel) - 0.5, py, 1, ph, `background:${T.lineStrong}; z-index:21;`);
  for (const by of [0, 1]) {
    const col = by ? T.p1 : T.p0;
    let prev = { x: px, y: Y(0) };
    M.forEach((m, k) => {
      if (m.by !== by)
        return;
      const pt = { x: X(k), y: Y(m.run || 0) };
      const dx = pt.x - prev.x, dy = pt.y - prev.y, len = Math.hypot(dx, dy);
      if (len > 0.5)
        P(`rcs${by}_${k}`, (prev.x + pt.x) / 2 - len / 2, (prev.y + pt.y) / 2 - 1, len, 2, `background:${col}; transform:rotate(${Math.atan2(dy, dx)}rad); border-radius:1px; z-index:22;`);
      const d = m.bingo ? 6 : k === R.sel ? 8 : 0;
      if (d)
        P(`rcd${by}_${k}`, pt.x - d / 2, pt.y - d / 2, d, d, `background:${k === R.sel ? T.text : col}; border-radius:50%; z-index:23;`);
      const hb = P(`rch${by}_${k}`, pt.x - 10, pt.y - 10, 20, 20, `z-index:24; cursor:pointer; border-radius:50%; &:hover { background:rgba(255,255,255,.08); }`, "", true);
      if (hb?.press?.held)
        R.rowHeld = true;
      if (hb?.press?.released && R.moved <= 6) {
        R.sel = k;
        snd("tap");
      }
      prev = pt;
    });
  }
}
function drawReview(G, M, R, rows, x, y, w) {
  const T = tk(), GC = GRADE(T);
  const rated = rows.filter((m) => m.kind === "play" && m.best);
  const lost = rated.reduce((s, m) => s + (m.lost || 0), 0);
  P("rrvh", x, y, w, 22, `${ft(16, 600)} color:${T.text}; z-index:20;`, U.mode === "pass" ? "All moves" : "Your moves");
  P("rrvs", x, y + 22, w, 18, `${ft(12)} color:${T.text2}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:20;`, rated.length ? `Points left on the table: ${lost} · average ${Math.round(lost / rated.length)} per move · tap a move to see it` : rows.length ? "Tap a move to see it on the board" : "No moves were played.");
  let ry = y + 48;
  rows.forEach((m, k) => {
    const on = m.idx === R.sel, rh = 48;
    const row = P("rrw" + k, x, ry, w, rh, `background:${on ? T.surface2 : T.surface}; border:1px solid ${on ? T.lineStrong : T.line}; border-radius:10px; cursor:pointer; z-index:20; transition:background 120ms ${EASE}; &:hover { background:${T.surface2}; } &:active { background:${T.surface3}; }`, "", true);
    if (row?.press?.held)
      R.rowHeld = true;
    if (row?.press?.released && R.moved <= 6) {
      R.sel = on ? -1 : m.idx;
      snd(on ? "back" : "tap");
    }
    if (on)
      P("rrwb" + k, x, ry + 8, 3, rh - 16, `background:${m.by ? T.p1 : T.p0}; border-radius:2px; z-index:21; pointer-events:none;`);
    const nx = x + 12, inner = w - 24;
    P("rrn" + k, nx, ry + 6, 24, 18, `${ft(12)} color:${T.text3}; z-index:21; pointer-events:none;`, String(m.idx + 1));
    const g = m.kind === "play" ? m.g : "", chipW = g ? 46 : 0;
    const lostTxt = m.kind === "play" && m.lost > 0 ? `−${m.lost}` : "";
    P("rrm" + k, nx + 26, ry + 5, inner - 26 - chipW - 44, 20, `${ft(14, 600)} color:${T.text}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:21; pointer-events:none;`, `${U.mode === "pass" ? nameOf(G, m.by) + " · " : ""}${disp(m)}${m.coord ? "  " + m.coord : ""}${m.kind === "play" ? "  +" + m.score : ""}`);
    if (lostTxt)
      P("rrlo" + k, nx + inner - chipW - 44, ry + 5, 40, 20, `${ft(14, 600)} color:${T.text2}; text-align:right; z-index:21; pointer-events:none;`, lostTxt);
    if (g)
      P("rrg" + k, nx + inner - chipW, ry + 6, chipW, 18, `background:${GC[g] || T.text3}; color:${g === "Slip" ? T.onAccent : "#fff"}; ${ft(11, 600)} line-height:18px; text-align:center; border-radius:6px; z-index:21; pointer-events:none;`, g);
    const bestTxt = m.kind !== "play" ? "" : !m.best ? "Not rated" : g === "Best" ? "The best play there was" : `Best: ${m.best.display || m.best.word}${m.best.coord ? " " + m.best.coord : ""} ${m.best.score}`;
    P("rrbe" + k, nx + 26, ry + 26, inner - 26, 16, `${ft(12)} color:${T.text2}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:21; pointer-events:none;`, bestTxt);
    ry += rh + 4;
  });
}
export function pageHandoff() {
  const G = U.G, T = tk(), W = canvas.width, H = canvas.height, RAIL = 48;
  if (U.prefs?.skipHandoff) {
    U.page = "game";
    return;
  }
  const p = GM.cur(), o = G.players[1 - G.turn];
  const w = Math.min(420, W - RAIL - 32), x = Math.max(16, Math.round((W - RAIL - w) / 2)), h = 356, y = Math.max(16, Math.round((H - h) / 2));
  const fade = reduced() ? "" : `animation:rhf 180ms ${EASE} both; @keyframes rhf { from { opacity:0 } to { opacity:1 } }`;
  B("hbg", `position:absolute; left:0; top:0; width:${W}px; height:${H}px; background:${T.bg}; z-index:0;`);
  B("hbar", `position:absolute; left:${x}px; top:${y}px; width:48px; height:4px; border-radius:2px; background:${G.turn ? T.p1 : T.p0}; z-index:2; ${fade}`);
  B("htitle", `position:absolute; left:${x}px; top:${y + 16}px; width:${w}px; ${ft(28, 700)} color:${T.text}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:2; ${fade}`, `${p.name}'s turn`);
  B("hbody", `position:absolute; left:${x}px; top:${y + 58}px; width:${w}px; ${ft(14)} color:${T.text2}; z-index:2; ${fade}`, "Hand the device over. Your tiles stay hidden until you tap.");
  const M = movesOf(G), last = M[M.length - 1];
  const lastTxt = last ? `${nameOf(G, last.by)} · ${last.coord ? last.coord + " " : ""}${disp(last)}${last.kind === "play" ? " · +" + last.score : ""}` : G.log?.[0] ? `${G.log[0].by} · ${G.log[0].word} · +${G.log[0].total}` : "";
  if (lastTxt)
    B("hlast", `position:absolute; left:${x}px; top:${y + 112}px; max-width:${w}px; height:32px; padding:0 12px; box-sizing:border-box; background:${T.surface}; border:1px solid ${T.line}; border-radius:6px; ${ft(14)} line-height:30px; color:${T.text}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:2; ${fade}`, lastTxt);
  const sw = (w - 8) / 2;
  [p, o].forEach((q, k) => {
    const idx = G.players.indexOf(q), sx = x + k * (sw + 8);
    B("hs" + k, `position:absolute; left:${r(sx)}px; top:${y + 160}px; width:${r(sw)}px; height:64px; background:${T.surface}; border:1px solid ${T.line}; border-radius:10px; z-index:2; ${fade}`);
    B("hsn" + k, `position:absolute; left:${r(sx + 12)}px; top:${y + 170}px; width:${r(sw - 24)}px; ${ft(12, 600)} color:${T.text2}; white-space:nowrap; overflow:hidden; z-index:3;`, q.name);
    B("hsv" + k, `position:absolute; left:${r(sx + 12)}px; top:${y + 186}px; width:${r(sw - 24)}px; ${ft(28, 700)} color:${idx ? T.p1 : T.p0}; z-index:3;`, String(q.score));
  });
  B("hbag", `position:absolute; left:${x}px; top:${y + 232}px; width:${w}px; ${ft(12)} color:${T.text3}; z-index:2;`, `${G.bag.length} tiles in the bag`);
  const k = U.KB?.lexi?.keys;
  if (bt("hready", x, y + 252, w, 48, "Show my tiles", "primary") || k?.space?.pressed || k?.enter?.pressed) {
    U.page = "game";
    snd("turn");
    return;
  }
  const on = !!U.prefs?.skipHandoff;
  const sk = B("hskip", `position:absolute; left:${x}px; top:${y + 312}px; width:${w}px; height:44px; display:flex; align-items:center; gap:12px; padding:0 4px; box-sizing:border-box; border-radius:8px; cursor:pointer; ${ft(14)} color:${T.text2}; z-index:2; &:hover { background:${T.surface}; color:${T.text}; } ${fade}`, "", true);
  B("hskipbox", `position:absolute; left:${x + 4}px; top:${y + 324}px; width:20px; height:20px; box-sizing:border-box; border-radius:4px; border:1.5px solid ${on ? T.accent : T.lineStrong}; background:${on ? T.accent + " " + ico("check", T.onAccent, 16) + " center/16px no-repeat" : "transparent"}; z-index:3; pointer-events:none;`);
  B("hskipt", `position:absolute; left:${x + 36}px; top:${y + 312}px; width:${w - 40}px; height:44px; ${ft(14)} line-height:44px; color:${T.text2}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:3; pointer-events:none;`, "Skip hand-off screens");
  if (sk?.press?.released) {
    U.prefs = { ...U.prefs || {}, skipHandoff: !on };
    try {
      K.savePrefs?.();
    } catch {}
    snd("tap");
  }
}
