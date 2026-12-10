import { N, CENTER, PREMIUM, VALUES } from "../rules.js";
import { ready } from "../dict.js";
import * as K from "./core.js";
import { U, B, LETTERS, S, clamp, go, hit, r, say } from "./core.js";
import * as GM from "./game.js";
import { botMove, cur, defineWord, freeCell, humanTurn, pendAt, playWord, previewNow, recallAll, shuffle, viewerOf, wordAt } from "./game.js";
import { drawBag, drawHud, drawKeys, drawMenu, drawToast } from "./hud.js";
import { drawBackdrop } from "./pages.js";
const tk = () => K.TK;
const ELEV = () => K.ELEV;
const EASE = K.EASE;
const SANS = () => K.SANS();
const SERIF = () => K.SERIF();
const hexA = (hex, a) => K.hexA ? K.hexA(hex, a) : `rgba(${parseInt(hex.slice(1), 16) >> 16},${parseInt(hex.slice(1), 16) >> 8 & 255},${parseInt(hex.slice(1), 16) & 255},${a})`;
const calm = () => U.prefs?.motion === "reduced";
const pts = () => U.prefs?.points ?? true;
const LABEL_INK = { TW: "#FFFFFF", DW: "#6A2414", TL: "#FFFFFF", DL: "#173E60" };
const TIP = { TW: "Triple word: the whole word ×3", DW: "Double word: the whole word ×2", TL: "Triple letter: this tile ×3", DL: "Double letter: this tile ×2" };
const ico = (name, color) => K.icon ? K.icon(name, color, 24, name === "star") : "none";
export function geo() {
  const L = { ...K.lay() };
  L.portrait = L.kind === "port";
  L.rgap = L.rgap ?? 4;
  const G = rackGeo(L);
  L.rx = G.x0;
  L.ry = G.y0;
  L.fm = 0;
  L.btnY = L.act?.y ?? L.H - 52;
  return L;
}
function rackGeo(L) {
  const { rack: R, rt } = L, g = L.rgap ?? 4, tw = rt * 7 + g * 6;
  const shares = L.kind === "land" && R.w >= tw + 90;
  const x0 = r(shares ? R.x + 4 : R.x + Math.max(0, (R.w - tw) / 2)), y0 = r(R.y + (R.h - rt) / 2);
  return { x0, y0, rt, g, tw };
}
export function view(L) {
  if (!U.G.zoom)
    return { z: L.cell, ox: 0, oy: 0, n: N };
  return { z: L.board / 9, ox: U.G.pan.x, oy: U.G.pan.y, n: 9 };
}
export function cellRect(L, V, i) {
  const col = i % N - V.ox, row = Math.floor(i / N) - V.oy;
  if (col < 0 || row < 0 || col >= V.n || row >= V.n)
    return null;
  return { x: L.bx + col * V.z, y: L.by + row * V.z, s: V.z };
}
export function cellAt(L, V, px, py) {
  const col = Math.floor((px - L.bx) / V.z), row = Math.floor((py - L.by) / V.z);
  if (col < 0 || row < 0 || col >= V.n || row >= V.n)
    return -1;
  return (row + V.oy) * N + col + V.ox;
}
export function rackSlot(L, px, py, len) {
  const { x0, y0, rt, g, tw } = rackGeo(L);
  if (py < y0 - rt * 0.6 || py > y0 + rt * 1.6 || px < x0 - rt * 0.5 || px > x0 + tw + rt * 0.5)
    return -1;
  return clamp(Math.floor((px - x0 + g / 2) / (rt + g)), 0, Math.max(0, len - 1));
}
export function face(key, x, y, s, l, blank, state = "rack", z = 10, press = false, mot = "", shadow = "") {
  const T = tk(), rad = Math.max(3, r(s * 0.12));
  const ghost = state === "ghost";
  const ring = { ok: T.success, bad: T.error, last0: T.p0, last1: T.p1 }[state];
  const bevel = `inset 0 -2px 0 rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.55)`;
  const shadows = [ring ? `inset 0 0 0 2px ${ring}` : "", ghost ? "" : bevel, blank && !ghost ? `inset 0 0 0 1px ${T.tileEdge}` : "", shadow].filter(Boolean).join(", ");
  const fill = ghost ? `background:${hexA(T.success, 0.25)}; border:1px dashed ${T.success};` : `background:${state === "pending" || state === "ok" || state === "bad" ? T.tilePending : T.tile}; border-bottom:1px solid ${T.tileEdge};`;
  const t = B(key, `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${r(s)}px; height:${r(s)}px; ${fill} border-radius:${rad}px; box-shadow:${shadows || "none"}; display:flex; align-items:center; justify-content:center; padding-bottom:${r(s * 0.06)}px; color:${ghost ? T.success : T.tileInk}; font:${blank ? "italic " : ""}600 ${r(s * 0.58)}px/1 ${SERIF()}; z-index:${z}; ${press ? "cursor:grab;" : "pointer-events:none;"} ${mot}`, l === "?" ? "" : l, press);
  if (!blank && l !== "?" && s >= 14 && pts()) {
    const v = String(VALUES[l] ?? "");
    B(key + "v", `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${r(s)}px; height:${r(s)}px; display:flex; align-items:flex-end; justify-content:flex-end; padding:0 ${r(s * 0.09)}px ${r(s * 0.06)}px 0; color:${ghost ? T.success : T.tileVal}; font:600 ${r(Math.max(7, s * 0.24))}px/1 ${SANS()}; font-variant-numeric:tabular-nums; z-index:${z + 1}; pointer-events:none; ${mot}`, v);
  }
  return t;
}
export function placeFromRack(k, i) {
  const rk = cur().rack, l = rk[k];
  if (l === undefined || !freeCell(i))
    return false;
  U.G.touch = i;
  if (l === "?") {
    U.picker = { i, k };
    S("pick");
    return true;
  }
  rk.splice(k, 1);
  U.G.pending.push({ i, l, blank: false });
  U.G.sel = -1;
  previewNow();
  S("drop");
  return true;
}
function wordCells(i) {
  const run = (d) => {
    const same = (a, b) => d !== 1 || Math.floor(a / N) === Math.floor(b / N);
    let s = i;
    while (s - d >= 0 && U.G.board[s - d] && same(s - d, s))
      s -= d;
    const out = [];
    let j = s;
    while (j < 225 && U.G.board[j] && same(j, s)) {
      out.push(j);
      j += d;
    }
    return out;
  };
  const h = run(1);
  if (h.length >= 2)
    return h;
  const v = run(N);
  return v.length >= 2 ? v : h;
}
function lift(p) {
  U.G.pending = U.G.pending.filter((q) => q !== p);
  cur().rack.push(p.blank ? "?" : p.l);
  U.G.sel = -1;
  previewNow();
  S("back");
}
function slideTo(to, dx, dy, self = -1) {
  if (to < 0)
    return -1;
  const free = (j) => j === self || freeCell(j);
  if (free(to))
    return to;
  const h = Math.abs(dx) >= Math.abs(dy);
  for (const sg of [1, -1]) {
    const d = (h ? dx >= 0 ? 1 : -1 : dy >= 0 ? N : -N) * sg;
    let j = to;
    for (let n = 0;n < N; n++) {
      if (h && Math.floor((j + d) / N) !== Math.floor(j / N))
        break;
      j += d;
      if (j < 0 || j >= 225)
        break;
      if (free(j))
        return j;
    }
  }
  return -1;
}
export function tapCell(i) {
  U.G.touch = i;
  const p = pendAt(i);
  if (p) {
    lift(p);
    return;
  }
  if (U.G.board[i]) {
    U.G.flash = { tiles: wordCells(i), at: U.T };
    defineWord(wordAt(i));
    return;
  }
  if (U.G.sel >= 0) {
    placeFromRack(U.G.sel, i);
    return;
  }
  if (U.G.arrow && U.G.arrow.i === i)
    U.G.arrow = U.G.arrow.dir === "h" ? { i, dir: "v" } : null;
  else
    U.G.arrow = { i, dir: "h" };
  U.G.arrowStart = U.G.arrow ? { ...U.G.arrow } : null;
  U.G.typed = [];
  S("tap");
}
export function release(L, V) {
  const d = U.drag;
  U.drag = null;
  const px = pointer.x, py = pointer.y;
  if (!humanTurn() || U.overlay || U.picker)
    return;
  if (d.src === "pan" || d.lp)
    return;
  if (!d.moved) {
    if (d.audit)
      return;
    if (d.src === "rack") {
      const rk0 = cur().rack;
      if (U.G.sel >= 0 && U.G.sel !== d.k && U.G.sel < rk0.length && d.k < rk0.length) {
        [rk0[U.G.sel], rk0[d.k]] = [rk0[d.k], rk0[U.G.sel]];
        U.G.sel = -1;
        S("shuffle");
        return;
      }
      U.G.sel = U.G.sel === d.k ? -1 : d.k;
      S("pick");
      return;
    }
    const dbl = U._tap && U._tap.i === d.i && U.T - U._tap.at < 0.38 && L.kind !== "desk" && !U.G.board[d.i] && !pendAt(d.i);
    U._tap = { i: d.i, at: U.T };
    if (dbl) {
      toggleZoom(d.i);
      U._tap = null;
      return;
    }
    tapCell(d.i);
    return;
  }
  const rk = cur().rack;
  const to = slideTo(cellAt(L, V, px, py), d.hx ?? px - d.x0, d.hy ?? py - d.y0, d.src === "cell" ? d.i : -1);
  if (d.src === "rack") {
    if (to >= 0) {
      placeFromRack(d.k, to);
      return;
    }
    const slot = rackSlot(L, px, py, rk.length);
    if (slot >= 0) {
      const [l] = rk.splice(d.k, 1);
      rk.splice(Math.min(slot, rk.length), 0, l);
      U.G.sel = -1;
      S("shuffle");
      return;
    }
    S("back");
    return;
  }
  const p = pendAt(d.i);
  if (!p)
    return;
  if (to >= 0) {
    if (to !== p.i) {
      p.i = to;
      U.G.touch = to;
      previewNow();
      S("drop");
    }
    return;
  }
  const slot = rackSlot(L, px, py, rk.length + 1);
  if (slot >= 0) {
    U.G.pending = U.G.pending.filter((q) => q !== p);
    rk.splice(Math.min(slot, rk.length), 0, p.blank ? "?" : p.l);
    previewNow();
    S("back");
    return;
  }
  S("back");
}
function toggleZoom(i) {
  U.G.zoom = !U.G.zoom;
  if (U.G.zoom)
    U.G.pan = { x: clamp(i % N - 4, 0, 6), y: clamp(Math.floor(i / N) - 4, 0, 6) };
  U._zoomAt = U.T;
  S("tap");
}
export function typeLetter(l, shift) {
  if (!U.G.arrow && !U.G.pending.length && U.G.board.every((c) => !c)) {
    U.G.arrow = { i: CENTER, dir: "h" };
    U.G.arrowStart = { ...U.G.arrow };
  }
  if (!U.G.arrow) {
    const k = cur().rack.indexOf(l);
    if (k >= 0) {
      U.G.sel = k;
      S("pick");
    }
    return;
  }
  const d = U.G.arrow.dir === "h" ? 1 : N;
  let i = U.G.arrow.i;
  while (i < 225 && (U.G.board[i] || pendAt(i))) {
    if (d === 1 && i % N === N - 1)
      return S("invalid");
    i += d;
  }
  if (i >= 225)
    return S("invalid");
  const rk = cur().rack;
  let k = shift ? -1 : rk.indexOf(l), blank = false;
  if (k < 0) {
    k = rk.indexOf("?");
    blank = true;
  }
  if (k < 0) {
    say(`No ${l} on your rack`, true);
    return S("invalid");
  }
  rk.splice(k, 1);
  U.G.pending.push({ i, l, blank });
  U.G.typed.push(i);
  U.G.touch = i;
  U.G.sel = -1;
  const edge = d === 1 ? i % N === N - 1 : i + N >= 225;
  U.G.arrow = { i: edge ? i : i + d, dir: U.G.arrow.dir };
  if (U.G.zoom)
    U.G.pan = { x: clamp(U.G.arrow.i % N - 4, 0, 6), y: clamp(Math.floor(U.G.arrow.i / N) - 4, 0, 6) };
  previewNow();
  S("type");
}
export function keyTick() {
  if (!U.KB)
    return;
  const k = U.KB.lexi?.keys;
  if (!k)
    return;
  const shift = !!k.shift?.held;
  for (const c of LETTERS)
    if (k[c]?.pressed)
      typeLetter(c.toUpperCase(), shift);
  if (k.back?.pressed) {
    let i = U.G.typed.pop();
    while (i !== undefined && !pendAt(i))
      i = U.G.typed.pop();
    const p = i !== undefined ? pendAt(i) : U.G.pending[U.G.pending.length - 1];
    if (p) {
      U.G.pending = U.G.pending.filter((q) => q !== p);
      cur().rack.push(p.blank ? "?" : p.l);
      if (U.G.arrow)
        U.G.arrow = { i: p.i, dir: U.G.arrow.dir };
      previewNow();
      S("undo");
    }
  }
  if (k.enter?.pressed)
    playWord();
  const home = () => {
    U.G.arrow = U.G.arrowStart ? { ...U.G.arrowStart } : null;
    U.G.typed = [];
  };
  if (k.esc?.pressed || k.home?.pressed) {
    recallAll();
    home();
    S("back");
  }
  const mv = !U.G.pending.length && (U.G.arrow || k.left?.pressed || k.right?.pressed);
  if (mv) {
    const dc = (k.right?.pressed ? 1 : 0) - (k.left?.pressed ? 1 : 0), dr = (k.down?.pressed ? 1 : 0) - (k.up?.pressed ? 1 : 0);
    if (dc || dr) {
      const a = U.G.arrow || { i: U.G.touch ?? CENTER, dir: "h" };
      const i = clamp(Math.floor(a.i / N) + (U.G.arrow ? dr : 0), 0, N - 1) * N + clamp(a.i % N + (U.G.arrow ? dc : 0), 0, N - 1);
      U.G.arrow = { i, dir: a.dir };
      U.G.arrowStart = { ...U.G.arrow };
      U.G.typed = [];
      if (U.G.zoom)
        U.G.pan = { x: clamp(i % N - 4, 0, 6), y: clamp(Math.floor(i / N) - 4, 0, 6) };
      S("tap");
    }
  } else {
    if (k.down?.pressed) {
      recallAll();
      home();
      S("back");
    }
    if (k.up?.pressed)
      shuffle();
    if ((k.left?.pressed || k.right?.pressed) && U.G.arrow) {
      U.G.arrow = { i: U.G.arrow.i, dir: U.G.arrow.dir === "h" ? "v" : "h" };
      S("tap");
    }
  }
  if (k.flip?.pressed && U.G.arrow) {
    U.G.arrow = { i: U.G.arrow.i, dir: U.G.arrow.dir === "h" ? "v" : "h" };
    if (!U.G.pending.length)
      U.G.arrowStart = { ...U.G.arrow };
    S("tap");
  }
  if (k.space?.pressed && U.G.arrow) {
    const a = U.G.arrow, c = a.i % N + (a.dir === "h" ? 1 : 0), rr = Math.floor(a.i / N) + (a.dir === "v" ? 1 : 0);
    if (c < N && rr < N) {
      U.G.arrow = { i: rr * N + c, dir: a.dir };
      S("tap");
    }
  }
}
export function pageGame() {
  const L = geo();
  drawBackdrop(0);
  if (U.G.over)
    return go("results");
  if (U._bg !== U.G) {
    U._bg = U.G;
    U._seen = new Map;
    U._pendPrev = new Set;
    U._coach = (U.stats?.games || 0) === 0 && U.mode !== "pass" ? 0 : -1;
    U._radarAt = null;
    U._tap = null;
  }
  const human = humanTurn();
  const V = view(L);
  if (human)
    gestures(L, V);
  if (U.drag) {
    const dx = pointer.x - U.drag.x0, dy = pointer.y - U.drag.y0;
    if (Math.hypot(dx, dy) > 6)
      U.drag.moved = true;
    const tr = U.drag.trail || (U.drag.trail = [{ t: U.T, x: U.drag.x0, y: U.drag.y0 }]), lt = tr[tr.length - 1];
    if (pointer.x !== lt.x || pointer.y !== lt.y) {
      tr.push({ t: U.T, x: pointer.x, y: pointer.y });
      while (tr.length > 2 && U.T - tr[1].t > 0.15)
        tr.shift();
      U.drag.hx = pointer.x - tr[0].x;
      U.drag.hy = pointer.y - tr[0].y;
    }
    if (U.drag.src === "cellpan" && U.drag.moved)
      U.drag.src = "pan";
    if (U.drag.src === "pan")
      U.G.pan = { x: clamp(U.drag.p0.x - Math.round(dx / V.z), 0, 6), y: clamp(U.drag.p0.y - Math.round(dy / V.z), 0, 6) };
    if (U.drag.moved && (U.drag.src === "rack" || U.drag.src === "cell" && pendAt(U.drag.i)) && !U.drag.picked) {
      U.drag.picked = true;
      S("pick");
    }
    const dg = U.drag;
    if (dg && dg.src === "cell" && !dg.moved && !dg.lp && !dg.audit && U.T - (dg.t0 ?? U.T) >= 0.45) {
      const c = U._chip, onChip = c && pointer.x >= c.x && pointer.x <= c.x + c.w && pointer.y >= c.y && pointer.y <= c.y + c.h;
      const p = pendAt(dg.i);
      if (p && !onChip) {
        dg.lp = true;
        lift(p);
      }
    }
    if (U.drag && !(pointer.down || U.drag.box?.press?.held))
      release(L, V);
  }
  if (human && !U.overlay && !U.picker)
    keyTick();
  else if (U.KB?.lexi?.keys?.esc?.pressed && (U.overlay || U.picker)) {
    if (U.overlay === "swap")
      U.swapSel.clear();
    U.overlay = U.overlay === "keys" && U.G ? "menu" : null;
    U.picker = null;
    S("back");
  }
  if (U.G.queued && ready()) {
    U.G.queued = false;
    playWord();
  }
  drawBoard(L, V, human);
  drawMarks(L, V, human);
  drawDrag(L, V);
  drawBubble(L, V);
  drawRack(L, human);
  drawHud(L, human);
  drawFx(L, V);
  drawFirstDraw(L);
  if (human)
    drawCoach(L, V);
  drawTip(L, V);
  if (U.picker)
    drawPicker(L);
  if (U.overlay === "bag" || U.overlay === "swap")
    drawBag(L);
  if (U.overlay === "menu")
    drawMenu(L);
  if (U.overlay === "keys")
    drawKeys(L);
  drawToast(L);
  if (!U.G.over && cur().kind === "bot" && U.T >= U.G.botAt)
    botMove();
}
function gestures(L, V) {
  const free = !U.overlay && !U.picker;
  const onBoard = pointer.x >= L.bx && pointer.x < L.bx + L.board && pointer.y >= L.by && pointer.y < L.by + L.board;
  const rb = ((pointer.buttons ?? 0) & 2) !== 0;
  if (rb && !U._rb && free && onBoard) {
    const p = pendAt(cellAt(L, V, pointer.x, pointer.y));
    if (p) {
      lift(p);
      U.drag = null;
    }
  }
  U._rb = rb;
  const w = pointer.wheel || 0, kk = U.KB?.lexi?.keys;
  if (w && free && onBoard) {
    if (kk?.ctrl?.held) {
      if (U.T - (U._wz ?? -9) > 0.3 && w < 0 === !U.G.zoom) {
        U._wz = U.T;
        toggleZoom(cellAt(L, V, pointer.x, pointer.y));
      }
    } else if (U.G.zoom) {
      U._wacc = (U._wacc || 0) + w;
      const st = Math.trunc(U._wacc / 60);
      if (st) {
        U._wacc -= st * 60;
        U.G.pan = kk?.shift?.held ? { x: clamp(U.G.pan.x + st, 0, 6), y: U.G.pan.y } : { x: U.G.pan.x, y: clamp(U.G.pan.y + st, 0, 6) };
      }
    }
  }
  const ps = (typeof pointers !== "undefined" && pointers ? Array.from(pointers) : []).filter((q) => q && (q.down || (q.buttons ?? 0) & 1));
  if (ps.length >= 2 && free) {
    const d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
    if (!U._pinch) {
      U._pinch = { d0: Math.max(1, d), done: false };
      U.drag = null;
    } else if (!U._pinch.done) {
      const q = d / U._pinch.d0;
      if (q > 1.25 && !U.G.zoom || q < 0.8 && U.G.zoom) {
        U._pinch.done = true;
        const mx = (ps[0].x + ps[1].x) / 2, my = (ps[0].y + ps[1].y) / 2;
        toggleZoom(Math.max(0, cellAt(L, V, mx, my)));
      }
    }
    U.drag = null;
  } else if (ps.length < 2 && !(U._pinch && ps.length))
    U._pinch = null;
}
function drawTip(L, V) {
  if (pointer.touch || U.drag || U.overlay || U.picker) {
    U._hov = null;
    return;
  }
  const i = cellAt(L, V, pointer.x, pointer.y), pr = i >= 0 ? PREMIUM[i] : null;
  if (!pr || U.G.board[i] || pendAt(i)) {
    U._hov = null;
    return;
  }
  if (U._hov?.i !== i)
    U._hov = { i, at: U.T };
  if (U.T - U._hov.at < 0.35)
    return;
  const R = cellRect(L, V, i);
  if (!R)
    return;
  const T = tk(), text = i === CENTER ? "Start: the first word covers this square · double word" : TIP[pr];
  const w = r(text.length * 6.9 + 24), x = r(clamp(R.x + R.s / 2 - w / 2, 4, L.W - 52 - w)), y = r(R.y - 34 >= 2 ? R.y - 34 : R.y + R.s + 6);
  B("tip", `position:absolute; left:${x}px; top:${y}px; width:${w}px; height:28px; padding:0 12px; background:${T.surface}; border:1px solid ${T.lineStrong}; border-radius:6px; color:${T.text}; font:400 12px/26px ${SANS()}; white-space:nowrap; text-align:left; z-index:58; pointer-events:none;`, text);
}
function lastMove() {
  if (U.G.lastMove)
    return U.G.lastMove;
  const l = U.G.last;
  return l ? { who: l.by, tiles: l.placed } : null;
}
function verdict() {
  const pv = U.G.preview, v = U.G.verdict;
  if (!U.G.pending.length)
    return null;
  if (!ready() || U.G.queued)
    return { wait: true };
  if (!pv && !v)
    return null;
  return { ok: v ? v.ok : pv.ok, score: v?.score ?? pv?.total ?? 0, bad: v?.bad ?? pv?.bad?.[0]?.word ?? null, reason: v?.reason ?? pv?.reason ?? "", words: pv?.words || [], bingo: !!pv?.bingo };
}
function drawBoard(L, V, human) {
  const T = tk(), { bx, by, board } = L;
  const well = B("well", `position:absolute; left:${bx}px; top:${by}px; width:${board + 1}px; height:${board + 1}px; background:${T.board}; border-radius:${L.kind === "desk" ? 10 : 4}px; z-index:2; cursor:pointer; touch-action:none;`, "", true);
  if (hit(well) && human && !U.overlay && !U.picker && !U.drag) {
    const i = cellAt(L, V, pointer.x, pointer.y);
    if (i >= 0) {
      const p = pendAt(i);
      U.drag = { src: !p && !U.G.board[i] && U.G.zoom && U.G.sel < 0 ? "cellpan" : "cell", i, x0: pointer.x, y0: pointer.y, moved: false, box: well, key: "well", p0: { ...U.G.pan }, t0: U.T };
    }
  }
  if (L.coords && (U.prefs?.coords ?? true) && !U.G.zoom) {
    const g = L.gut || 14;
    for (let k = 0;k < N; k++) {
      const cap = `position:absolute; color:${T.text3}; font:600 11px/14px ${SANS()}; letter-spacing:.06em; text-align:center; pointer-events:none; z-index:2;`;
      B("cx" + k, `${cap} left:${r(bx + k * L.cell)}px; top:${r(by - g)}px; width:${L.cell}px; height:${g}px; line-height:${g}px;`, String.fromCharCode(65 + k));
      B("cy" + k, `${cap} left:${r(bx - g - 2)}px; top:${r(by + k * L.cell)}px; width:${g}px; height:${L.cell}px; line-height:${L.cell}px;`, String(k + 1));
    }
  }
  const lm = lastMove(), lastSet = lm ? new Set(lm.tiles) : null;
  const ver = verdict(), bad = U.T - (U.G.invalidAt ?? -9) < 0.9 || ver && !ver.wait && !ver.ok;
  const fl = U.G.flash && U.T - U.G.flash.at < 1.5 ? new Set(U.G.flash.tiles || []) : null;
  if (U.G.radarSet && U.G.radarAt !== U._radarAt) {
    U._radarAt = U.G.radarAt;
    U._radarMark = (U.G.moves?.length ?? 0) * 1000 + (U.G.log?.length ?? 0);
  }
  const radar = U.G.radarSet && human && U._radarMark === (U.G.moves?.length ?? 0) * 1000 + (U.G.log?.length ?? 0) ? U.G.radarSet : null;
  const dragI = U.drag?.moved && U.drag.src === "cell" ? U.drag.i : -1;
  const ghost = U.G.ghost?.tiles ? new Map(U.G.ghost.tiles.map((g) => [g.i, g])) : null;
  const zooming = U.T - (U._zoomAt ?? -9) < 0.3 && !calm() ? `transition:left .25s ${EASE}, top .25s ${EASE}, width .25s ${EASE}, height .25s ${EASE};` : "";
  const pendNow = new Set(U.G.pending.map((p) => p.i));
  const bot = U.G.botAnim;
  for (let i = 0;i < 225; i++) {
    const R = cellRect(L, V, i);
    if (!R)
      continue;
    const x = r(R.x + 1), y = r(R.y + 1), s = r(R.x + R.s) - r(R.x) - 1;
    const pr = PREMIUM[i], t = U.G.board[i], p = pendAt(i);
    if (!t || bot && !calm() && bot.tiles?.includes(i)) {
      let { cell: bgc, cellText: ink } = T, label = "", fs = 8, extra = "";
      if (pr) {
        bgc = T[pr.toLowerCase()];
        ink = LABEL_INK[pr];
      }
      if (i === CENTER) {
        extra = `background-image:${ico("star", LABEL_INK.DW)}; background-size:60%; background-position:center; background-repeat:no-repeat;`;
      } else if (pr && s >= 44) {
        label = pr;
        fs = r(Math.min(16, s * 0.3));
      } else if (pr && s >= 18) {
        label = pr;
        fs = r(Math.max(8, s * 0.36));
      }
      const hc = pr && (U.prefs?.contrast ?? false);
      const rings = [radar?.has(i) && !t && !p ? `inset 0 0 0 2px ${hexA(T.success, 0.6)}` : "", hc ? s >= 20 ? "inset 0 0 0 2px rgba(0,0,0,.6)" : "inset 0 0 0 1px rgba(0,0,0,.6)" : ""].filter(Boolean);
      const ring = rings.length ? `box-shadow:${rings.join(", ")};` : "";
      B("c" + i, `position:absolute; left:${x}px; top:${y}px; width:${s}px; height:${s}px; background-color:${bgc}; ${extra} border-radius:${s < 24 ? 1 : 2}px; display:flex; align-items:center; justify-content:center; text-align:center; white-space:pre-line; color:${ink}; font:${s >= 44 || hc ? 700 : 600} ${fs}px/1.05 ${SANS()}; letter-spacing:.02em; z-index:3; pointer-events:none; ${ring} ${zooming}`, label);
    }
    const bk = t && bot && !calm() ? bot.tiles?.indexOf(i) ?? -1 : -1;
    const waiting = bk >= 0 && U.T < (bot.at ?? 0) + bk * (bot.gap ?? 0.12);
    if (t && waiting)
      U._seen.delete(i);
    if (t && !waiting) {
      if (!U._seen.has(i))
        U._seen.set(i, U._pendPrev.has(i) ? -9 : U.T);
      const fresh = U.T - U._seen.get(i) < 0.25 && !calm();
      const state = lastSet?.has(i) ? lm.who === 0 ? "last0" : "last1" : "board";
      const mot = `${fresh ? `animation: tin .18s ${EASE} both; @keyframes tin { from { transform: scale(.9); opacity:0 } to { transform:none; opacity:1 } }` : ""} ${zooming}`;
      face("bt" + i, x, y, s, t.l, t.blank, state, 8, false, mot, fl?.has(i) ? `0 0 0 2px ${T.text}` : "");
    } else if (p && i !== dragI) {
      const state = bad ? "bad" : ver?.ok ? "ok" : "pending";
      const shake = U.T - (U.G.invalidAt ?? -9) < 0.25 && !calm() ? `animation: shk .2s ease-out both; @keyframes shk { 25% { transform:translateX(-3px) } 75% { transform:translateX(3px) } }` : "";
      face("bt" + i, x, y, s, p.l, p.blank, state, 8, false, `${shake} ${zooming}`);
    } else if (ghost?.has(i)) {
      const g = ghost.get(i);
      face("gh" + i, x, y, s, g.l, g.blank, "ghost", 8);
    }
  }
  U._pendPrev = pendNow;
}
function drawMarks(L, V, human) {
  const T = tk();
  if (U.G.arrow && human) {
    const R = cellRect(L, V, U.G.arrow.i);
    if (R && (freeCell(U.G.arrow.i) || !U.G.pending.length && U.G.board[U.G.arrow.i]))
      B("arrow", `position:absolute; left:${r(R.x + 1)}px; top:${r(R.y + 1)}px; width:${r(R.s - 1)}px; height:${r(R.s - 1)}px; border-radius:3px; border:2px solid ${T.accent}; background:${hexA(T.accent, 0.18)} ${ico(U.G.arrow.dir === "h" ? "chevronRight" : "chevronDown", T.accent)} center/70% no-repeat; z-index:9; pointer-events:none;`);
  }
  const hw = U.G.hintWhere;
  if (hw && human && hw.i >= 0) {
    const R = cellRect(L, V, hw.i);
    if (R)
      B("hintw", `position:absolute; left:${r(R.x)}px; top:${r(R.y)}px; width:${r(R.s + 1)}px; height:${r(R.s + 1)}px; border-radius:4px; box-shadow:0 0 0 2px ${T.accent}; background:${ico(hw.dir === "down" ? "chevronDown" : "chevronRight", T.accent)} center/70% no-repeat; z-index:9; pointer-events:none; ${calm() ? "" : `animation: hin .25s ${EASE} both; @keyframes hin { from { transform: scale(1.6); opacity:0 } to { transform:none; opacity:1 } }`}`);
  }
  if (human && U.G.sel >= 0 && !pointer.touch && !U.drag && !U.overlay && !U.picker) {
    const i = cellAt(L, V, pointer.x, pointer.y);
    const R = i >= 0 && freeCell(i) ? cellRect(L, V, i) : null;
    if (R)
      B("hovc", `position:absolute; left:${r(R.x)}px; top:${r(R.y)}px; width:${r(R.s + 1)}px; height:${r(R.s + 1)}px; border-radius:4px; box-shadow:inset 0 0 0 2px ${T.accent}; z-index:9; pointer-events:none;`);
  }
}
function dragLetter() {
  const d = U.drag;
  if (!d?.moved || d.src !== "rack" && d.src !== "cell")
    return null;
  if (d.src === "rack") {
    const l = cur().rack[d.k];
    return l ? { l, blank: l === "?" } : null;
  }
  const p = pendAt(d.i);
  return p ? { l: p.l, blank: p.blank } : null;
}
function drawDrag(L, V) {
  const T = tk(), dl = dragLetter();
  if (!dl)
    return;
  const at = cellAt(L, V, pointer.x, pointer.y);
  const to = slideTo(at, pointer.x - U.drag.x0, pointer.y - U.drag.y0, U.drag.src === "cell" ? U.drag.i : -1);
  const R = to >= 0 ? cellRect(L, V, to) : null;
  if (R) {
    B("hov", `position:absolute; left:${r(R.x)}px; top:${r(R.y)}px; width:${r(R.s + 1)}px; height:${r(R.s + 1)}px; border-radius:4px; box-shadow:inset 0 0 0 2px ${T.accent}; background:${hexA(T.accent, 0.2)}; z-index:9; pointer-events:none;`);
  }
  const s = r(Math.max(L.rt, V.z) * 1.08), touch = pointer.touch;
  face("drag", pointer.x - s / 2, pointer.y - (touch ? s * 0.95 : s / 2), s, dl.l, dl.blank, "rack", 70, false, "", ELEV());
  if (touch && L.kind !== "desk" && at >= 0)
    drawLoupe(L, to >= 0 ? to : at, dl);
}
function drawLoupe(L, to, dl) {
  const T = tk(), cs = 32, g = 2, w = cs * 3 + g * 4, cx = clamp(pointer.x, w / 2 + 4, L.W - 52 - w / 2), cy = Math.max(w / 2 + 4, pointer.y - 70 - w / 2 - 20);
  const x0 = r(cx - w / 2), y0 = r(cy - w / 2);
  B("lp", `position:absolute; left:${x0}px; top:${y0}px; width:${w}px; height:${w}px; border-radius:16px; background:${T.board}; border:1px solid ${T.lineStrong}; box-shadow:${ELEV()}; z-index:72; pointer-events:none;`);
  const c0 = to % N, r0 = Math.floor(to / N);
  for (let dy = -1;dy <= 1; dy++)
    for (let dx = -1;dx <= 1; dx++) {
      const k = (dy + 1) * 3 + dx + 1, c = c0 + dx, rr = r0 + dy, x = x0 + g + 1 + (dx + 1) * (cs + g), y = y0 + g + 1 + (dy + 1) * (cs + g);
      if (c < 0 || c >= N || rr < 0 || rr >= N)
        continue;
      const i = rr * N + c, pr = PREMIUM[i], t = U.G.board[i] || pendAt(i);
      if (dx === 0 && dy === 0 && freeCell(i)) {
        face("lpt", x, y, cs, dl.l, dl.blank, "pending", 74);
      } else if (t)
        face("lpt" + k, x, y, cs, t.l, t.blank, U.G.board[i] ? "board" : "pending", 74);
      else
        B("lpc" + k, `position:absolute; left:${x}px; top:${y}px; width:${cs}px; height:${cs}px; border-radius:3px; background:${pr ? T[pr.toLowerCase()] : T.cell}; color:${pr ? LABEL_INK[pr] : T.cellText}; display:flex; align-items:center; justify-content:center; font:600 11px/1 ${SANS()}; z-index:73; pointer-events:none;`, i === CENTER ? "DW" : pr);
    }
  B("lpr", `position:absolute; left:${x0 + g + cs + g}px; top:${y0 + g + cs + g}px; width:${cs + 2}px; height:${cs + 2}px; border-radius:5px; box-shadow:0 0 0 2px ${T.accent}; z-index:76; pointer-events:none;`);
}
function drawRack(L, human) {
  const T = tk(), viewer = viewerOf(), rack = viewer.rack, G = rackGeo(L);
  B("tray", `position:absolute; left:${G.x0 - 4}px; top:${G.y0 - 4}px; width:${G.tw + 8}px; height:${G.rt + 8}px; background:${T.surface}; border:1px solid ${T.line}; border-radius:10px; z-index:4; pointer-events:none;`);
  if (human && U.G.sel >= 0 && !U.overlay && !U.picker && !U.drag) {
    const off = B("desel", `position:absolute; left:0; top:0; width:100%; height:100%; background:transparent; z-index:1;`, "", true);
    if (hit(off)) {
      U.G.sel = -1;
      S("back");
    }
  }
  const d = U.drag, dragK = d?.moved && d.src === "rack" ? d.k : -1;
  const dl = dragLetter();
  const len = dragK >= 0 ? rack.length : rack.length + 1;
  const hs = dl && human ? rackSlot(L, pointer.x, pointer.y, len) : -1;
  const slide = calm() ? "" : `transition: left .12s ${EASE}, top .12s ${EASE};`;
  let pos = 0;
  for (let k = 0;k < rack.length; k++) {
    if (k === dragK) {
      face("rk" + k, d.ox ?? G.x0, d.oy ?? G.y0, G.rt, rack[k], rack[k] === "?", "rack", 1, human, "opacity:0;");
      if (hs < 0)
        pos++;
      continue;
    }
    const slot = pos + (hs >= 0 && pos >= hs ? 1 : 0);
    pos++;
    const sel = U.G.sel === k && human;
    const x = G.x0 + slot * (G.rt + G.g), y = G.y0 - (sel ? 6 : 0);
    const t = face("rk" + k, x, y, G.rt, rack[k], rack[k] === "?", "rack", 12, human, slide, sel ? `0 0 0 2px ${T.accent}` : "");
    if (hit(t) && human && !U.overlay && !U.picker && !U.drag)
      U.drag = { src: "rack", k, x0: pointer.x, y0: pointer.y, moved: false, box: t, key: "rk" + k, ox: x, oy: y };
  }
  if (!rack.length && !U.G.pending.length)
    B("rackempty", `position:absolute; left:${G.x0}px; top:${G.y0}px; width:${G.tw}px; height:${G.rt}px; display:flex; align-items:center; justify-content:center; color:${T.text3}; font:400 14px/20px ${SANS()}; z-index:5;`, "Rack empty");
}
export function drawBubble(L, V) {
  if (!U.G.pending.length || cur() !== viewerOf() && U.mode !== "pass") {
    U._chip = null;
    return;
  }
  const T = tk(), v = verdict();
  if (!v) {
    U._chip = null;
    return;
  }
  const desk = L.kind === "desk";
  const main = v.words?.[0]?.cells?.length ? v.words[0].cells.slice().sort((a, b) => a - b) : U.G.pending.map((p) => p.i).sort((a, b) => a - b);
  const across = main.length < 2 ? !(main.length === 1 && (U.G.board[main[0] - N] || U.G.board[main[0] + N])) : main[1] - main[0] === 1;
  let text, fill, ink = "#FFFFFF", pips = 0, keep = "";
  const best = U.G.bestNow?.score;
  if (v.wait) {
    text = "Checking";
    fill = T.surface2;
    ink = T.text2;
  } else if (v.ok) {
    fill = T.success;
    const isBest = best != null && v.score >= best && best > 0;
    text = `${isBest ? "Best " : ""}+${v.score}${v.bingo ? " Bingo" : ""}`;
    if (best > 0) {
      const q = v.score / best;
      pips = q >= 1 ? 4 : q >= 0.75 ? 3 : q >= 0.5 ? 2 : q >= 0.25 ? 1 : 0;
    }
    if (desk)
      keep = cur().rack.length ? `keep ${cur().rack.map((l) => l === "?" ? "?" : l).join(" ")}` : "out";
  } else {
    fill = T.error;
    text = v.bad ? `${v.bad} isn't a word` : v.reason ? v.reason[0].toUpperCase() + v.reason.slice(1) : "Not a play";
  }
  const fs = 16, padL = best > 0 && v.ok ? 40 : 10;
  const w = r(Math.min(L.board, padL + 14 + Math.max(text.length * fs * 0.64, keep.length * 12 * 0.6 + 14))), h = keep ? 44 : 28;
  const rs = main.map((i) => cellRect(L, V, i)).filter(Boolean);
  const right = L.bx + L.board + (L.kind === "port" ? 0 : 20), bottom = L.by + L.board;
  let x, y;
  if (!rs.length) {
    x = L.bx + L.board / 2 - w / 2;
    y = L.by + 4;
  } else {
    const a = rs[0], z = rs[rs.length - 1];
    if (across) {
      x = z.x + z.s + 4;
      y = z.y + z.s / 2 - h / 2;
      if (x + w > right) {
        x = a.x - 4 - w;
        if (x < L.bx - (L.gut || 0)) {
          x = clamp(a.x, L.bx, right - w);
          y = z.y + z.s + 4;
          if (y + h > bottom)
            y = a.y - h - 4;
        }
      }
    } else {
      x = z.x + z.s / 2 - w / 2;
      y = z.y + z.s + 4;
      if (y + h > bottom) {
        y = a.y - h - 4;
        if (y < L.by) {
          y = z.y + z.s / 2 - h / 2;
          x = z.x + z.s + 4;
          if (x + w > right)
            x = a.x - 4 - w;
        }
      }
    }
  }
  x = r(clamp(x, 2, L.W - w - 2));
  y = r(clamp(y, 2, L.H - h - 2));
  const chip = B("pv", `position:absolute; left:${x}px; top:${y}px; width:${w}px; height:${h}px; padding:${keep ? 3 : 0}px 10px 0 ${padL}px; border-radius:6px; background:${fill}; color:${ink}; font:600 ${fs}px/${keep ? 22 : 28}px ${SANS()}; font-variant-numeric:tabular-nums; white-space:pre; overflow:hidden; text-overflow:ellipsis; box-shadow:0 2px 6px rgba(0,0,0,.25); z-index:15; pointer-events:none; ${calm() ? "" : `transition: left .12s ${EASE}, top .12s ${EASE};`}`, keep ? `${text}
` : text, true);
  if (keep)
    B("pvk", `position:absolute; left:${x + padL + 12}px; top:${y + 25}px; width:${w - padL - 22}px; height:16px; color:rgba(255,255,255,.9); font:400 12px/16px ${SANS()}; white-space:nowrap; overflow:hidden; z-index:16; pointer-events:none;`, keep);
  if (keep) {
    let tone = null;
    try {
      tone = U.BOT?.leaveTone?.(cur().rack.slice());
    } catch {}
    if (tone)
      B("pvd", `position:absolute; left:${x + padL}px; top:${y + 30}px; width:6px; height:6px; border-radius:50%; background:${tone === "good" ? "#FFFFFF" : "rgba(255,255,255,.35)"}; z-index:16; pointer-events:none;`);
  }
  if (padL > 10)
    for (let k = 0;k < 4; k++)
      B("pvp" + k, `position:absolute; left:${x + 8 + k * 7}px; top:${y + (keep ? 11 : 11)}px; width:6px; height:6px; border-radius:50%; background:${k < pips ? "#FFFFFF" : "rgba(255,255,255,.3)"}; z-index:16; pointer-events:none;`);
  U._chip = { x, y, w, h };
  const inChip = pointer.x >= x && pointer.x <= x + w && pointer.y >= y && pointer.y <= y + h;
  const held = !!(U.drag && !U.drag.moved && U.drag.src === "cell" && inChip && U.T - (U.drag.t0 ?? U.T) >= 0.4);
  if (held && U.drag)
    U.drag.audit = true;
  const hover = !pointer.touch && pointer.x >= x && pointer.x <= x + w && pointer.y >= y && pointer.y <= y + h;
  if (v.ok && v.words?.length && (held || hover))
    drawAudit(L, v, x, y, w, h);
}
function drawAudit(L, v, x, y, w, h) {
  const T = tk();
  const lines = v.words.map((wd) => {
    let sum = 0, wm = 1;
    const parts = wd.cells.map((c) => {
      const p = pendAt(c), t = p || U.G.board[c];
      if (!t)
        return "";
      const val = t.blank ? 0 : VALUES[t.l] || 0;
      let lmul = 1;
      if (p) {
        const pr = PREMIUM[c];
        if (pr === "TL")
          lmul = 3;
        else if (pr === "DL")
          lmul = 2;
        else if (pr === "TW")
          wm *= 3;
        else if (pr === "DW")
          wm *= 2;
      }
      sum += val * lmul;
      return `${t.blank ? t.l.toLowerCase() : t.l} ${val}${lmul > 1 ? `×${lmul}` : ""}`;
    });
    return `${wd.word}
${parts.join(" · ")} = ${sum}${wm > 1 ? ` ×${wm} = ${sum * wm}` : ""}`;
  });
  if (v.bingo)
    lines.push("Bingo  +50");
  lines.push(`Total  ${v.score}`);
  const cw = Math.min(260, L.W - 16), ch = lines.reduce((a, s) => a + s.split(`
`).length * 16 + 6, 12);
  const ax = r(clamp(x, 8, L.W - cw - 56)), ay = r(y - ch - 6 >= 4 ? y - ch - 6 : y + h + 6);
  B("aud", `position:absolute; left:${ax}px; top:${ay}px; width:${cw}px; padding:8px 12px; background:${T.surface}; border:1px solid ${T.line}; border-radius:10px; box-shadow:${ELEV()}; color:${T.text}; font:400 12px/16px ${SANS()}; font-variant-numeric:tabular-nums; white-space:pre-line; text-align:left; z-index:60; pointer-events:none;`, lines.join(`

`).replace(/\n\n/g, `
`));
}
export function drawRate() {}
function drawFx(L, V) {
  const T = tk();
  U.fx = (U.fx || []).filter((f) => U.T - f.at < 1.3);
  if (calm())
    return;
  for (const f of U.fx) {
    if (f.kind !== "score" || f.bingo || !f.cells?.length)
      continue;
    const i = f.cells.reduce((a, b) => Math.max(a, b)), R = cellRect(L, V, i);
    if (!R)
      continue;
    B("fxn" + f.id, `position:absolute; left:${r(R.x + R.s + 2)}px; top:${r(R.y + R.s / 2 - 12)}px; height:24px; padding:0 8px; border-radius:6px; background:${f.mine === false ? T.p1 : T.success}; color:${f.mine === false ? T.onAccent : "#FFFFFF"}; font:600 14px/24px ${SANS()}; font-variant-numeric:tabular-nums; white-space:nowrap; z-index:17; pointer-events:none; animation: pop .9s ${EASE} both; @keyframes pop { 0% { transform: translateY(4px); opacity:0 } 20% { transform:none; opacity:1 } 70% { opacity:1 } 100% { transform: translateY(-8px); opacity:0 } }`, `+${f.total}`);
  }
  const ev = (U.G.events || []).filter((e) => e.kind === "bingo").pop();
  const fb = U.fx.filter((f) => f.bingo).pop();
  const b = ev && U.T - ev.at < 1.2 ? { who: ev.who, word: ev.word, score: ev.score } : fb && U.T - fb.at < 1.2 ? { who: fb.mine === false ? 1 : 0, word: U.G.last?.word || "", score: fb.total } : null;
  if (!b)
    return;
  const cw = Math.min(320, L.board - 32), phone = L.kind !== "desk", ch = phone ? 112 : 128;
  const x = r(L.bx + L.board / 2 - cw / 2), y = r(L.by + L.board / 2 - ch / 2);
  const anim = `animation: bgo 1.2s ${EASE} both; @keyframes bgo { 0% { opacity:0; transform: translateY(6px) } 15% { opacity:1; transform:none } 85% { opacity:1 } 100% { opacity:0 } }`;
  B("bgc", `position:absolute; left:${x}px; top:${y}px; width:${cw}px; height:${ch}px; background:${T.surface}; border:1px solid ${T.line}; border-radius:12px; box-shadow:${ELEV()}; z-index:50; pointer-events:none; ${anim}`);
  B("bgl", `position:absolute; left:${x}px; top:${y + 14}px; width:${cw}px; text-align:center; color:${b.who === 0 ? T.accent : T.p1}; font:600 11px/14px ${SANS()}; letter-spacing:.06em; z-index:51; pointer-events:none; ${anim}`, "BINGO");
  B("bgw", `position:absolute; left:${x}px; top:${y + 32}px; width:${cw}px; text-align:center; color:${T.text}; font:600 ${phone ? 32 : 40}px/${phone ? 36 : 44}px ${SERIF()}; letter-spacing:.04em; white-space:nowrap; overflow:hidden; z-index:51; pointer-events:none; ${anim}`, b.word);
  B("bgs", `position:absolute; left:${x}px; top:${y + ch - 38}px; width:${cw}px; text-align:center; color:${T.text2}; font:600 ${phone ? 16 : 20}px/26px ${SANS()}; font-variant-numeric:tabular-nums; z-index:51; pointer-events:none; ${anim}`, `+50 bonus · +${b.score}`);
}
function drawFirstDraw(L) {
  const fd = U.G.firstDraw;
  if (!fd || !fd.tiles || U.T - (fd.at ?? -9) > 1.4)
    return;
  if (!U._fdSaid) {
    U._fdSaid = fd;
    S("firstDraw");
  } else if (U._fdSaid !== fd) {
    U._fdSaid = fd;
    S("firstDraw");
  }
  const T = tk(), s = L.kind === "desk" ? 56 : 44, cw = Math.min(280, L.board - 24), ch = s + 84;
  const x = r(L.bx + L.board / 2 - cw / 2), y = r(L.by + L.board / 2 - ch / 2);
  const fade = calm() ? "" : `animation: fdo 1.4s ${EASE} both; @keyframes fdo { 0% { opacity:0 } 12% { opacity:1 } 85% { opacity:1 } 100% { opacity:0 } }`;
  B("fdc", `position:absolute; left:${x}px; top:${y}px; width:${cw}px; height:${ch}px; background:${T.surface}; border:1px solid ${T.line}; border-radius:12px; box-shadow:${ELEV()}; z-index:50; pointer-events:none; ${fade}`);
  const names = U.G.players.map((p, k) => k === 0 && U.mode !== "pass" ? "You" : p.name || `Player ${k + 1}`);
  for (let k = 0;k < 2; k++) {
    const tx = r(x + cw / 2 + (k ? 16 : -16 - s)), ty = y + 16;
    const l = fd.tiles[k] || "?";
    const flip = calm() ? "" : `animation: ffl${k} .25s ${EASE} ${0.1 + k * 0.15}s both; @keyframes ffl${k} { from { transform: rotateY(90deg) } to { transform:none } }`;
    face("fdt" + k, tx, ty, s, l, l === "?", fd.starter === k ? k ? "last1" : "last0" : "rack", 51, false, `${flip} ${fade}`);
    B("fdn" + k, `position:absolute; left:${tx - 12}px; top:${ty + s + 6}px; width:${s + 24}px; text-align:center; color:${T.text2}; font:400 12px/16px ${SANS()}; z-index:51; pointer-events:none; ${fade}`, names[k]);
  }
  B("fdt", `position:absolute; left:${x}px; top:${y + ch - 32}px; width:${cw}px; text-align:center; color:${T.text}; font:600 16px/22px ${SANS()}; z-index:51; pointer-events:none; ${fade}`, fd.starter === 0 && U.mode !== "pass" ? "You start" : `${names[fd.starter] || "Purl"} ${fd.starter === 0 && U.mode !== "pass" ? "start" : "starts"}`);
}
function drawCoach(L, V) {
  if (U._coach == null || U._coach < 0 || U.overlay || U.picker || U.drag?.moved)
    return;
  const empty = U.G.board.every((c) => !c), v = verdict();
  if (!empty) {
    U._coach = -1;
    return;
  }
  if (U._coach === 0 && U.G.pending.length)
    U._coach = 1;
  if (U._coach === 1 && pendAt(CENTER))
    U._coach = 2;
  if (U._coach === 2 && v?.ok)
    U._coach = 3;
  if (U._coach >= 1 && !U.G.pending.length)
    U._coach = 0;
  const T = tk(), G = rackGeo(L);
  let tgt, text;
  if (U._coach === 0) {
    tgt = { x: G.x0, y: G.y0, w: G.tw, h: G.rt };
    text = "Drag a tile onto the board, or tap a tile and then a square.";
  } else if (U._coach === 1) {
    const R = cellRect(L, V, CENTER);
    if (!R)
      return;
    tgt = { x: R.x, y: R.y, w: R.s, h: R.s };
    text = "The first word must cover the star.";
  } else if (U._coach === 2) {
    const c = U._chip;
    if (!c)
      return;
    tgt = c;
    text = "Your score shows here as you build. Red means it isn't a word yet.";
  } else {
    const a = L.act;
    if (!a)
      return;
    tgt = { x: a.x + a.w - 120, y: a.y, w: 120, h: a.h };
    text = "Press Play to lay your word.";
  }
  const S0 = L.side && L.strip;
  let cw = S0 ? Math.min(300, S0.w - 20) : L.strip && L.strip.h >= 60 ? Math.min(L.strip.w - 8, 340) : Math.min(240, L.W - 64);
  const ch = 20 * Math.ceil(text.length * 7.4 / (cw - 24)) + 50;
  const side = !!S0 && S0.h >= ch + 12;
  const onBoardTgt = tgt.x + tgt.w <= L.bx + L.board + 4;
  let x, y, bx, beak, cwPort = 0;
  if (side && onBoardTgt) {
    x = r(S0.x + 10);
    y = r(clamp(tgt.y + tgt.h / 2 - ch / 2, S0.y, S0.y + S0.h - ch));
    beak = "left";
    bx = r(clamp(tgt.y + tgt.h / 2 - 6, y + 10, y + ch - 22));
  } else if (side) {
    x = r(clamp(tgt.x + tgt.w / 2 - cw / 2, S0.x, S0.x + S0.w - cw));
    y = r(S0.y + S0.h - ch - 2);
    beak = "down";
    bx = r(clamp(tgt.x + tgt.w / 2 - 6, x + 12, x + cw - 24));
  } else {
    const st = L.strip;
    if (st && st.h >= 60) {
      const cw2 = Math.min(st.w - 8, 340);
      x = r(st.x + (st.w - cw2) / 2);
      const up = onBoardTgt;
      y = r(up ? st.y + 4 : st.y + st.h - ch - 2);
      beak = up ? "up" : "down";
      bx = r(clamp(tgt.x + tgt.w / 2 - 6, x + 12, x + cw2 - 24));
      cwPort = cw2;
    } else {
      x = r(L.bx + (L.board - cw) / 2);
      y = r(L.by + L.board - ch - 8);
      beak = "";
      bx = 0;
    }
  }
  const above = beak === "down";
  if (cwPort)
    cw = cwPort;
  const anim = calm() ? "" : `animation: cin .18s ${EASE} both; @keyframes cin { from { opacity:0; transform: translateY(${above ? 4 : -4}px) } to { opacity:1; transform:none } }`;
  B("cm", `position:absolute; left:${x}px; top:${y}px; width:${cw}px; height:${ch}px; padding:10px 12px; background:${T.surface}; border:1px solid ${T.lineStrong}; border-radius:10px; color:${T.text}; font:400 14px/20px ${SANS()}; text-align:left; z-index:55; pointer-events:none; ${anim}`, text);
  if (beak) {
    const bl = beak === "left", bpos = bl ? `left:${x - 6}px; top:${bx}px;` : `left:${bx}px; top:${above ? y + ch - 6 : y - 6}px;`;
    const bcut = bl ? "border-top:none; border-right:none;" : above ? "border-top:none; border-left:none;" : "border-bottom:none; border-right:none;";
    B("cmb", `position:absolute; ${bpos} width:12px; height:12px; background:${T.surface}; border:1px solid ${T.lineStrong}; ${bcut} transform:rotate(45deg); z-index:56; pointer-events:none; ${anim}`);
  }
  U._coachBox = { x, y, w: cw, h: ch, T: U.T };
  const sk = B("cms", `position:absolute; left:${x + cw - 64}px; top:${y + ch - 30}px; width:56px; height:24px; border-radius:6px; color:${T.text2}; font:600 12px/24px ${SANS()}; text-align:center; cursor:pointer; z-index:57; &:hover { background:${T.surface2}; color:${T.text} } &:active { transform:scale(.97) }`, "Skip", true);
  if (hit(sk)) {
    U._coach = -1;
    S("tap");
  }
}
export function drawPicker(L) {
  const T = tk(), { W, H } = L, desk = L.kind === "desk";
  const s = desk ? 44 : 40, cols = 7, w = desk ? 360 : Math.min(W - 16, 380), gap = Math.max(4, Math.floor((w - 32 - cols * s) / (cols - 1)));
  const h = 16 + 28 + 12 + 4 * s + 3 * gap + 16 + 44 + 16;
  const x = r(desk ? (W - 48) / 2 - w / 2 : (W - w) / 2), y = r(desk ? H / 2 - h / 2 : H - h);
  const up = calm() ? "" : `animation: shu .18s ${EASE} both; @keyframes shu { from { transform: translateY(${desk ? 8 : 40}px); opacity:0 } to { transform:none; opacity:1 } }`;
  const scrim = B("pkdim", `position:absolute; left:0; top:0; width:100%; height:100%; background:${T.scrim}; z-index:40;`, "", true);
  B("pkp", `position:absolute; left:${x}px; top:${y}px; width:${w}px; height:${h}px; background:${T.surface}; border:1px solid ${T.line}; border-radius:${desk ? "12px" : "16px 16px 0 0"}; box-shadow:${ELEV()}; z-index:41; ${up}`);
  B("pkt", `position:absolute; left:${x + 16}px; top:${y + 16}px; width:${w - 32}px; height:28px; color:${T.text}; font:600 16px/28px ${SANS()}; text-align:left; z-index:42; ${up}`, "Choose a letter for the blank");
  const gx = x + 16 + r((w - 32 - (cols * s + (cols - 1) * gap)) / 2);
  for (let k = 0;k < 26; k++) {
    const l = String.fromCharCode(65 + k);
    const t = face("pk" + k, gx + k % cols * (s + gap), y + 56 + Math.floor(k / cols) * (s + gap), s, l, true, "rack", 43, true, up);
    if (hit(t)) {
      const { i, k: rk } = U.picker;
      cur().rack.splice(rk, 1);
      U.G.pending.push({ i, l, blank: true });
      U.G.sel = -1;
      U.picker = null;
      previewNow();
      S("place");
      return;
    }
  }
  const kk = U.KB?.lexi?.keys;
  if (kk && U.picker) {
    for (const c of LETTERS)
      if (kk[c]?.pressed) {
        const { i, k: rk } = U.picker;
        cur().rack.splice(rk, 1);
        U.G.pending.push({ i, l: c.toUpperCase(), blank: true });
        U.G.sel = -1;
        U.picker = null;
        previewNow();
        S("place");
        return;
      }
  }
  if (desk)
    B("pkh", `position:absolute; left:${x + 16}px; top:${y + h - 16 - 44}px; width:${w - 140}px; height:44px; color:${T.text3}; font:400 12px/44px ${SANS()}; text-align:left; z-index:42; pointer-events:none; ${up}`, "Or type the letter");
  const cb = B("pkx", `position:absolute; left:${x + w - 16 - 96}px; top:${y + h - 16 - 44}px; width:96px; height:44px; border-radius:8px; color:${T.text2}; font:600 16px/44px ${SANS()}; text-align:center; cursor:pointer; z-index:43; &:hover { background:${T.surface2}; color:${T.text} } &:active { transform:scale(.97); background:${T.surface3} }`, "Cancel", true);
  if (hit(cb) || hit(scrim) && (pointer.y < y || pointer.x < x || pointer.x > x + w)) {
    U.picker = null;
    S("back");
  }
}
