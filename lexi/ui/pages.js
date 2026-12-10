import * as K from "./core.js";
import * as GM from "./game.js";
import * as NET from "../net/client.js";
import { PREMIUM, VALUES } from "../rules.js";
import { isWord, ready } from "../dict.js";
const { U, B, S, go, hit, pool, r } = K;
const T = () => K.TK;
const PINK = { TW: "#FFFFFF", DW: "#6A2414", TL: "#FFFFFF", DL: "#173E60" };
const PNAME = { TW: "Triple word", DW: "Double word", TL: "Triple letter", DL: "Double letter" };
const sans = () => K.SANS();
const serif = () => K.SERIF();
const font = (s, w = 400) => K.font(s, w);
const NUM = "font-variant-numeric:tabular-nums;";
const CAP = () => `${font(11, 600)} text-transform:uppercase; letter-spacing:.06em; color:${T().text2};`;
const reduced = () => U.prefs?.motion === "reduced";
const EASE = () => K.EASE || "cubic-bezier(.2,.8,.2,1)";
const rise = (k = 0, ms = 180) => reduced() ? "" : `animation: pgrise ${ms}ms ${EASE()} ${r(k)}ms both; @keyframes pgrise { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:none } }`;
function button(key, x, y, w, h, label, kind = "secondary", enabled = true, fs, iconName) {
  const b = K.btn(key, x, y, w, h, label, kind, enabled, fs, iconName);
  return enabled ? b : null;
}
const tile = (key, x, y, s, l, z = 10, anim = "") => K.tile(key, x, y, s, l, false, anim, z);
function BX(key, style, children) {
  let b = pool.get(key);
  if (!b) {
    b = spawn({ style, scroll: {}, children });
    pool.set(key, b);
  } else if (b.style !== style)
    b.style = style;
  U.seen.add(key);
  return b;
}
const keys = () => U.KB?.lexi?.keys || U.KB?.["lexi/keys"];
const kp = (n) => !!keys()?.[n]?.pressed;
function focusStart() {
  const id = U.page + "@" + U.pageAt;
  if (U._fpage !== id) {
    U._fpage = id;
    U._fi = -1;
  }
  U._fl = [];
}
function focusable(x, y, w, h, act, lr) {
  U._fl.push({ x, y, w, h, act, lr });
}
function focusEnd(fallback) {
  const L = U._fl || [], n = L.length;
  if (pointer.down)
    U._fi = -1;
  if (n) {
    if (kp("down")) {
      U._fi = U._fi < 0 ? 0 : (U._fi + 1) % n;
      S("tap");
    }
    if (kp("up")) {
      U._fi = U._fi < 0 ? n - 1 : (U._fi - 1 + n) % n;
      S("tap");
    }
  }
  if (U._fi >= n)
    U._fi = n - 1;
  const it = U._fi >= 0 ? L[U._fi] : null;
  if (it) {
    if (it.lr && kp("left"))
      it.lr(-1);
    if (it.lr && kp("right"))
      it.lr(1);
    B("pgfocus", `position:absolute; left:${r(it.x - 4)}px; top:${r(it.y - 4)}px; width:${r(it.w + 8)}px; height:${r(it.h + 8)}px; border:2px solid ${T().accent}; border-radius:12px; pointer-events:none; z-index:45;`);
  }
  if (kp("enter")) {
    if (it)
      it.act();
    else
      fallback?.();
  }
}
function frame() {
  const cw = canvas.width, ch = canvas.height, sa = canvas.safeArea || [0, 0, cw, ch];
  const RAIL = K.RAIL ?? 48, phone = Math.min(cw, ch) < 560, m = phone ? 16 : 24;
  const x0 = sa[0] + m, y0 = sa[1], x1 = Math.min(sa[0] + sa[2], cw - RAIL) - (phone ? 8 : m), y1 = sa[1] + sa[3];
  return { cw, ch, phone, m, x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, short: y1 - y0 < 520 };
}
const column = (f, maxW) => {
  const w = Math.min(maxW, f.w);
  return { x: r(f.x0 + (f.w - w) / 2), w };
};
function header(f, c, title, onBack) {
  const t = T(), y = f.y0 + 8;
  const bw = f.phone ? 88 : 96, bh = f.phone ? 44 : 40;
  focusable(c.x - 8, y, bw, bh, onBack);
  if (hit(button("pgback", c.x - 8, y, bw, bh, "Back", "ghost", true, 14, "back")) || kp("esc")) {
    onBack();
    return 0;
  }
  if (f.short) {
    B("pgtitle", `position:absolute; left:${r(c.x - 8 + bw + 8)}px; top:${y}px; width:${r(c.w - bw)}px; height:44px; display:flex; align-items:center; color:${t.text}; ${font(20, 600)} z-index:5;`, title);
    return y + 44 + 12;
  }
  B("pgtitle", `position:absolute; left:${c.x}px; top:${y + 52}px; width:${c.w}px; color:${t.text}; ${font(28, 700)} z-index:5; ${rise(0)}`, title);
  return y + 52 + 34 + 20;
}
export function drawBackdrop(dim = 0) {
  B("bg", `position:absolute; left:0; top:0; width:100%; height:100%; background:${T().bg}; z-index:0;`);
  if (dim)
    B("bgdim", `position:absolute; left:0; top:0; width:100%; height:100%; background:${T().scrim}; z-index:1;`);
}
const MODE_NAME = { online: "Online", solo: "Solo", pass: "Pass & Play", daily: "Daily tiles" };
const LEVEL_NAME = { easy: "Easy", normal: "Normal", hard: "Hard" };
function ago(at) {
  if (!at)
    return "";
  const s = (Date.now() - at) / 1000;
  if (s < 60)
    return "saved just now";
  if (s < 3600)
    return `saved ${Math.floor(s / 60)} min ago`;
  if (s < 86400)
    return `saved ${Math.floor(s / 3600)} h ago`;
  if (s < 172800)
    return "saved yesterday";
  const d = new Date(at);
  return "saved " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()] + " " + d.getUTCDate();
}
export function pageTitle() {
  const f = frame(), t = T();
  drawBackdrop();
  focusStart();
  const name = "I-SCRABBLE", nl = 9;
  const gap0 = f.phone ? 3 : 6, ts = Math.min(f.phone ? 40 : 60, Math.floor((f.w - gap0 * nl) / (nl + 0.5)));
  const gap = Math.max(3, r(ts * 0.1)), hw = r(ts * 0.42);
  const mw = nl * ts + (nl - 1) * gap + hw + gap;
  const saved = U.saved;
  const short = f.short;
  const bh = short ? 44 : 48, bg = 8, ch = short ? 56 : 64;
  const labels = saved ? ["c", "n", "h", "s", "x"] : ["p", "h", "s", "x"];
  const colW = f.phone ? f.w : 320;
  const sub = 20, dh = saved ? 8 + 36 : 0;
  const blockH = ts + 16 + sub + (short ? 20 : 40) + labels.length * bh + (labels.length - 1) * bg + (saved ? ch - bh : 0) + dh;
  const top = Math.max(f.y0 + (short ? 8 : 56), r(f.y0 + (f.h - blockH) / 2 - (short ? 0 : f.h * 0.04)));
  const cx = f.x0 + f.w / 2;
  if (U.titleIntroAt === undefined)
    U.titleIntroAt = U.T;
  const intro = U.T - U.titleIntroAt < 1.2;
  let x = cx - mw / 2, k = 0;
  for (const c of name) {
    const a = intro ? rise(k * 40, 250) : "";
    if (c === "-") {
      B("wmdash", `position:absolute; left:${r(x)}px; top:${r(top + ts / 2 - ts * 0.06)}px; width:${hw}px; height:${Math.max(3, r(ts * 0.12))}px; border-radius:2px; background:${t.tile}; z-index:6; ${a}`);
      x += hw + gap;
      k++;
      continue;
    }
    tile("wm" + k, x, top, ts, c, 6, a);
    x += ts + gap;
    k++;
  }
  const sy = top + ts + 16;
  B("tsub", `position:absolute; left:${r(cx - colW / 2)}px; top:${r(sy)}px; width:${r(colW)}px; text-align:center; color:${t.text2}; ${font(14)} z-index:5; ${intro ? rise(360, 250) : ""}`, "Scrabble against Purl, or a friend on this device.");
  let by = sy + sub + (short ? 20 : 40);
  const bx = cx - colW / 2;
  const act = {
    c: () => {
      S("tap");
      if (GM.resumeGame) {
        GM.resumeGame();
        if (U.G && U.page === "title")
          go("game");
      } else
        go("modes");
    },
    p: () => go("modes"),
    n: () => go("modes"),
    h: () => go("rules"),
    s: () => go("stats"),
    x: () => {
      U.shopFrom = "title";
      go("shop");
    }
  };
  const text = { p: "Play", n: "New game", h: "How to play", s: "Stats", x: "Shop" };
  labels.forEach((id, i) => {
    if (id === "c") {
      const opp = saved.mode === "pass" ? "Player 2" : "Purl";
      const what = [
        saved.mode === "solo" ? `${MODE_NAME.solo} · ${LEVEL_NAME[saved.level] || ""}` : MODE_NAME[saved.mode] || "Game",
        `${saved.you ?? 0}–${saved.them ?? 0} vs ${opp}`,
        ago(saved.at)
      ].filter(Boolean).join(" · ");
      const b = button("tbc", bx, by, colW, ch, "", "primary", true, 16);
      B("tbct", `position:absolute; left:${r(bx + 12)}px; top:${r(by + ch / 2 - 21)}px; width:${r(colW - 24)}px; text-align:center; color:${t.onAccent}; ${font(16, 600)} pointer-events:none; z-index:21;`, "Continue");
      B("tbcs", `position:absolute; left:${r(bx + 12)}px; top:${r(by + ch / 2 + 2)}px; width:${r(colW - 24)}px; text-align:center; color:${t.onAccent}; opacity:.72; ${font(12, 500)} white-space:nowrap; overflow:hidden; text-overflow:ellipsis; pointer-events:none; z-index:21;`, what);
      focusable(bx, by, colW, ch, act.c);
      if (hit(b))
        act.c();
      by += ch + bg;
      return;
    }
    const b = button("tb" + id, bx, by, colW, bh, text[id], i === 0 ? "primary" : "secondary", true, 16);
    focusable(bx, by, colW, bh, act[id]);
    if (hit(b))
      act[id]();
    by += bh + bg;
  });
  if (saved) {
    const armed = U._discAt !== undefined && U.T - U._discAt < 3;
    const dw = armed ? 220 : 180;
    const discard = () => {
      if (!armed) {
        U._discAt = U.T;
        S("tap");
        return;
      }
      U._discAt = undefined;
      S("tap");
      try {
        (GM.deleteSaved || GM.clearSaved)?.();
      } catch (e) {
        console.error("deleteSaved", e);
      }
      U.saved = null;
    };
    const db = button("tdisc", cx - dw / 2, by + 8, dw, 36, armed ? pointer.touch ? "Tap again to discard" : "Press again to discard" : "Discard saved game", armed ? "danger" : "ghost", true, 14);
    focusable(cx - dw / 2, by + 8, dw, 36, discard);
    if (hit(db))
      discard();
  }
  const toggle = () => {
    U.muted = !U.muted;
    try {
      U.SND?.setMuted?.(U.muted);
    } catch {}
    if (!U.muted)
      S("tap");
  };
  const snd = button("tmute", f.x0 - 8, f.y0 + 8, f.phone ? 44 : 112, f.phone ? 44 : 40, f.phone ? "" : U.muted ? "Sound off" : "Sound on", f.phone ? "icon" : "ghost", true, 14, U.muted ? "soundOff" : "sound");
  focusable(f.x0 - 8, f.y0 + 8, f.phone ? 44 : 112, f.phone ? 44 : 40, toggle);
  if (hit(snd))
    toggle();
  focusEnd(() => act[labels[0]]());
}
function segmented(key, x, y, w, h, options, value, enabled = true) {
  const t = T(), n = options.length, sw = (w - 4) / n;
  B(key, `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${r(w)}px; height:${r(h)}px; border-radius:10px; background:${t.surface}; border:1px solid ${t.line}; z-index:5; opacity:${enabled ? 1 : 0.38};`);
  let out = null;
  options.forEach(([v, label], i) => {
    const on = v === value;
    const b = B(key + i, `position:absolute; left:${r(x + 2 + i * sw)}px; top:${r(y + 2)}px; width:${r(sw)}px; height:${r(h - 4)}px; border-radius:8px; display:flex; align-items:center; justify-content:center; ${font(14, on ? 600 : 500)} color:${on ? t.text : t.text2}; background-color:${on ? t.surface3 : "transparent"}; border:1px solid ${on ? t.lineStrong : "transparent"}; z-index:6; transition: background-color 120ms ${EASE()}, color 120ms; ${enabled ? `cursor:pointer; &:hover { color:${t.text} } &:active { transform:scale(.97) }` : "pointer-events:none; opacity:.38;"}`, label, enabled);
    if (enabled && hit(b) && !on)
      out = v;
  });
  return out;
}
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MODES = [
  { id: "online", title: "Online", sub: () => {
    const n = Math.max(0, NET.online() - 1);
    return `Rated, matched by skill · ${n ? `${n} other${n > 1 ? "s" : ""} here now` : "you're first here"}`;
  } },
  { id: "solo", title: "Solo vs Purl", sub: () => "Play the computer at your level." },
  { id: "pass", title: "Pass & Play", sub: () => "Two players, one device." },
  { id: "daily", title: "Daily tiles", sub: () => {
    const d = new Date, day = MON[d.getUTCMonth()] + " " + d.getUTCDate();
    let done = false;
    try {
      done = !!GM.dailyDone?.();
    } catch {}
    if (done)
      return `Played today: ${U.daily?.score ?? 0}${U.daily?.them !== undefined ? "–" + U.daily.them : ""} · replays are practice`;
    return `Same bag for everyone today`;
  } }
];
const dayNum = (ms) => {
  const d = new Date(ms);
  return d.getUTCFullYear() * 1e4 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
};
function dailyStreak() {
  const d = U.daily, n = d?.streak | 0;
  if (n < 1 || !d?.date)
    return 0;
  const now = Date.now();
  return d.date === dayNum(now) || d.date === dayNum(now - 86400000) ? n : 0;
}
const LEVELS = { easy: "Short words, gentle play.", normal: "Solid words and some strategy.", hard: "Plays the best move it finds." };
const LV = ["easy", "normal", "hard"];
export function pageModes() {
  const f = frame(), t = T();
  drawBackdrop();
  focusStart();
  if (U._modesAt !== U.pageAt) {
    U._modesAt = U.pageAt;
    const lm = U.prefs?.lastMode, ll = U.prefs?.lastLevel;
    if (MODES.some((m) => m.id === lm))
      U.mode = lm;
    if (LV.includes(ll))
      U.level = ll;
  }
  const two = f.short && f.w >= 600;
  const c = column(f, two ? 900 : 560);
  const y0 = header(f, c, "New game", () => go("title"));
  if (!y0)
    return;
  const lw = two ? r((c.w - 24) / 2) : c.w, rx = two ? c.x + lw + 24 : c.x;
  const rowH = f.short ? 64 : 72;
  let y = y0;
  B("mcap0", `position:absolute; left:${c.x}px; top:${y}px; width:${lw}px; ${CAP()} z-index:5;`, "Mode");
  y += 16 + 8;
  MODES.forEach((m, k) => {
    const on = U.mode === m.id;
    const card = B("mrow" + k, `position:absolute; left:${c.x}px; top:${r(y)}px; width:${lw}px; height:${rowH}px; border-radius:12px; background-color:${on ? t.surface2 : t.surface}; border:1px solid ${on ? t.accent : t.line}; cursor:pointer; z-index:5; transition: background-color 120ms ${EASE()}, border-color 120ms, transform 120ms ${EASE()}; &:hover { background-color:${t.surface2} } &:active { transform:scale(.99) } ${rise(40 + k * 30)}`, "", true);
    const pick = () => {
      if (U.mode !== m.id) {
        U.mode = m.id;
        S("tap");
      }
    };
    focusable(c.x, y, lw, rowH, pick);
    if (hit(card))
      pick();
    B("mrad" + k, `position:absolute; left:${c.x + 16}px; top:${r(y + rowH / 2 - 10)}px; width:20px; height:20px; border-radius:50%; border:2px solid ${on ? t.accent : t.lineStrong}; z-index:6; pointer-events:none; ${rise(40 + k * 30)}`);
    if (on)
      B("mdot" + k, `position:absolute; left:${c.x + 21}px; top:${r(y + rowH / 2 - 5)}px; width:10px; height:10px; border-radius:50%; background:${t.accent}; z-index:7; pointer-events:none; ${reduced() ? "" : `animation: mdot 120ms ${EASE()} both; @keyframes mdot { from { transform:scale(0) } to { transform:none } }`}`);
    B("mt" + k, `position:absolute; left:${c.x + 52}px; top:${r(y + rowH / 2 - 21)}px; width:${lw - 68 - (m.id === "daily" && dailyStreak() ? 112 : 0)}px; color:${t.text}; ${font(16, 600)} z-index:6; pointer-events:none; ${rise(40 + k * 30)}`, m.title);
    const stk = m.id === "daily" ? dailyStreak() : 0, chw = stk ? 104 : 0;
    if (stk)
      B("mstk", `position:absolute; left:${r(c.x + lw - 16 - chw)}px; top:${r(y + rowH / 2 - 22)}px; width:${chw}px; height:22px; border-radius:6px; background:${t.surface3}; border:1px solid ${t.line}; display:flex; align-items:center; justify-content:center; color:${t.accent}; ${font(12, 600)} ${NUM} white-space:nowrap; z-index:7; pointer-events:none; ${rise(40 + k * 30)}`, `${stk}-day streak`);
    B("ms" + k, `position:absolute; left:${c.x + 52}px; top:${r(y + rowH / 2 + 2)}px; width:${lw - 68}px; color:${t.text2}; ${font(14)} white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:6; pointer-events:none; ${rise(40 + k * 30)}`, m.sub());
    y += rowH + 8;
  });
  let ry = two ? y0 : y + 16;
  const vsPurl = U.mode === "solo" || U.mode === "daily";
  B("mcap1", `position:absolute; left:${rx}px; top:${r(ry)}px; width:${lw}px; ${CAP()} z-index:5;`, "Purl's level");
  ry += 24;
  const lv = segmented("mlv", rx, ry, lw, 44, [["easy", "Easy"], ["normal", "Normal"], ["hard", "Hard"]], U.level, vsPurl);
  if (lv) {
    U.level = lv;
    S("tap");
  }
  if (vsPurl)
    focusable(rx, ry, lw, 44, () => {}, (d) => {
      const i = LV.indexOf(U.level), j = Math.max(0, Math.min(2, (i < 0 ? 1 : i) + d));
      if (LV[j] !== U.level) {
        U.level = LV[j];
        S("tap");
      }
    });
  ry += 44 + 8;
  B("mlvd", `position:absolute; left:${rx}px; top:${r(ry)}px; width:${lw}px; color:${t.text2}; ${font(12)} z-index:5;`, vsPurl ? LEVELS[U.level] || "" : U.mode === "online" ? `Online pairs you with the closest rating here. Yours: ${NET.rating()}.` : "Pass & Play has no computer opponent.");
  ry += 16 + (f.short ? 16 : 24);
  B("mcap2", `position:absolute; left:${rx}px; top:${r(ry)}px; width:${lw}px; ${CAP()} z-index:5;`, "Clock");
  ry += 24;
  const ck = segmented("mck", rx, ry, lw, 44, [[0, "Off"], [25, "25 min each"]], U.clockMin || 0);
  if (ck !== null) {
    U.clockMin = ck;
    S("tap");
  }
  focusable(rx, ry, lw, 44, () => {}, (d) => {
    const v = d > 0 ? 25 : 0;
    if ((U.clockMin || 0) !== v) {
      U.clockMin = v;
      S("tap");
    }
  });
  ry += 44 + 24;
  const sh = f.phone ? 48 : 44;
  const sy = two ? Math.min(f.y1 - sh - 12, Math.max(ry, f.y1 - sh - 12)) : f.phone ? Math.max(ry, f.y1 - sh - 16) : ry + 8;
  const sw = f.phone || two ? lw : 200;
  const sx = f.phone || two ? rx : c.x + c.w - sw;
  const start = () => {
    S("tap");
    U.prefs = { ...U.prefs || {}, lastMode: U.mode, lastLevel: U.level };
    try {
      K.savePrefs?.();
    } catch {}
    if (U.mode === "online") {
      NET.queue(true);
      K.go("queue");
      return;
    }
    newGameNow(U.mode, U.level);
  };
  focusable(sx, sy, sw, sh, start);
  if (hit(button("mstart", sx, sy, sw, sh, "Start", "primary", true, 16))) {
    start();
    return;
  }
  focusEnd(start);
}
function newGameNow(mode, level) {
  try {
    GM.newGame(mode, level);
  } catch (e) {
    console.error("newGame", e);
  }
}
export function pageQueue() {
  const f = frame(), t = T();
  drawBackdrop();
  focusStart();
  const c = column(f, 560);
  const cancel = () => {
    NET.queue(false);
    S("back");
    K.go("modes");
  };
  const y0 = header(f, c, "Finding a match", cancel);
  if (!y0)
    return;
  const seat = NET.mySeat()?.["lexi/net/seat"];
  if (seat && !seat.want && U.page === "queue")
    NET.queue(true);
  const wait = Math.max(0, U.T - (U.queueAt ?? U.T)), band = Math.round(100 + 20 * wait);
  const mm = Math.floor(wait / 60), ss = String(Math.floor(wait % 60)).padStart(2, "0");
  const others = Math.max(0, NET.online() - 1), looking = Math.max(0, NET.searching() - 1);
  let y = y0;
  B("qcard", `position:absolute; left:${c.x}px; top:${y}px; width:${c.w}px; height:148px; background:${t.surface}; border:1px solid ${t.line}; border-radius:12px; z-index:5;`);
  B("qr1", `position:absolute; left:${c.x + 16}px; top:${y + 16}px; width:${c.w - 32}px; ${CAP()} z-index:6;`, "Your rating");
  B("qr2", `position:absolute; left:${c.x + 16}px; top:${y + 34}px; width:${c.w - 32}px; color:${t.accent}; ${font(28, 700)} ${NUM} z-index:6;`, String(NET.rating()));
  B("qt", `position:absolute; left:${c.x + c.w - 136}px; top:${y + 34}px; width:120px; text-align:right; color:${t.text}; ${font(28, 700)} ${NUM} z-index:6;`, `${mm}:${ss}`);
  const bw = c.w - 32, fill = Math.min(1, band / 800);
  B("qbar", `position:absolute; left:${c.x + 16}px; top:${y + 84}px; width:${bw}px; height:4px; border-radius:2px; background:${t.surface3}; z-index:6;`);
  B("qbar2", `position:absolute; left:${r(c.x + 16 + bw * (1 - fill) / 2)}px; top:${y + 84}px; width:${r(bw * fill)}px; height:4px; border-radius:2px; background:${t.accent}; z-index:7; transition: left 400ms linear, width 400ms linear;`);
  B("qband", `position:absolute; left:${c.x + 16}px; top:${y + 98}px; width:${c.w - 32}px; color:${t.text2}; ${font(14)} ${NUM} z-index:6;`, band >= 800 ? "Looking for anyone here" : `Looking within ±${band} rating`);
  B("qwho", `position:absolute; left:${c.x + 16}px; top:${y + 120}px; width:${c.w - 32}px; color:${t.text3}; ${font(12)} ${NUM} z-index:6;`, others ? `${others} other player${others > 1 ? "s" : ""} here · ${looking} looking for a match` : "Nobody else is here yet. Invite a friend, or play Purl while you wait.");
  y += 148 + 16;
  const bh = f.phone ? 48 : 44;
  const invite = () => {
    S("tap");
    try {
      open("spawn:invite");
    } catch {}
  };
  focusable(c.x, y, c.w, bh, invite);
  if (hit(button("qinv", c.x, y, c.w, bh, "Invite a friend", "primary", true, 16, "person")))
    invite();
  y += bh + 8;
  const purl = () => {
    S("tap");
    U.mode = "solo";
    newGameNow("solo", U.level || "normal");
    K.say?.("Still looking. You'll be moved to your match when it's found.");
  };
  focusable(c.x, y, c.w, bh, purl);
  if (hit(button("qpurl", c.x, y, c.w, bh, "Play Purl while you wait", "secondary", true, 16, "bot"))) {
    purl();
    return;
  }
  y += bh + 8;
  focusable(c.x, y, c.w, bh, cancel);
  if (hit(button("qcan", c.x, y, c.w, bh, "Cancel", "ghost", true, 16))) {
    cancel();
    return;
  }
  y += bh + 16;
  B("qnote", `position:absolute; left:${c.x}px; top:${y}px; width:${c.w}px; color:${t.text3}; ${font(12)} z-index:5;`, `Matches are rated. ${Math.round(2)} minutes a turn; a player gone for 45 seconds loses.`);
  focusEnd(cancel);
}
const FALLBACK_RULES = [
  { head: "The aim", body: "Score more than your opponent by laying words crossword-style on the board." },
  { head: "Your turn", body: "Drag tiles to the board, or tap a tile then a square, or type. Lay them in one row or column, touching words already down. Press Play." },
  { head: "First word", body: "The first word covers the centre star and uses at least two tiles." },
  { head: "Swap and pass", body: "Swap tiles back into the bag while it holds seven or more, or pass. Six scoreless turns in a row end the game." },
  { head: "The end", body: "When the bag is empty and someone plays out, they gain the points left on the other rack, which its owner loses." }
];
function rulesSplit() {
  const R = U.TXT?.RULES;
  const norm = (a) => (a || []).map((s) => ({ head: s.head || s.title || "", body: s.body || "" }));
  if (R && !Array.isArray(R))
    return { basics: norm([...R.basics || [], ...R.ending || []]), scoring: norm(R.scoring) };
  if (Array.isArray(R) && R.length) {
    const all = norm(R), isS = (s) => /scor|premium|bonus|bingo|blank/i.test(s.head);
    return { basics: all.filter((s) => !isS(s)), scoring: all.filter(isS) };
  }
  return { basics: FALLBACK_RULES, scoring: [] };
}
const TABS = [["basics", "Basics", "Basics"], ["scoring", "Scoring", "Scoring"], ["two", "Two-letter words", "2-letter"], ["tips", "Tips", "Tips"], ["check", "Check a word", "Check"]];
function para(t, s) {
  return [{ style: `margin:20px 0 4px; color:${t.text}; ${font(20, 600)}`, text: s.head }, { style: `margin:0; color:${t.text2}; ${font(14)} max-width:68ch;`, text: s.body }];
}
function tileChild(t, s, l) {
  const v = String(VALUES[l] ?? "");
  return {
    style: `position:relative; width:${s}px; height:${s}px; border-radius:${Math.max(3, r(s * 0.12))}px; background:${t.tile}; border-bottom:1px solid ${t.tileEdge}; box-shadow: inset 0 -2px 0 rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.55); display:flex; align-items:center; justify-content:center; color:${t.tileInk}; font:600 ${r(s * 0.58)}px/1 ${serif()};`,
    text: l,
    children: [{ style: `position:absolute; right:${r(s * 0.08)}px; bottom:${r(s * 0.06)}px; color:${t.tileVal}; font:600 ${r(s * 0.24)}px/1 ${sans()}; ${NUM}`, text: v }]
  };
}
function excerpt(t, cs) {
  const word = "JOWL", cells = [];
  for (let y = 0;y < 5; y++)
    for (let x = 0;x < 5; x++) {
      const i = y * 15 + x, p = PREMIUM[i] || "", l = y === 0 && x < word.length ? word[x] : "";
      if (l) {
        cells.push(tileChild(t, cs, l));
        continue;
      }
      const bgc = p ? t[p.toLowerCase()] : t.cell;
      cells.push({ style: `width:${cs}px; height:${cs}px; border-radius:3px; background:${bgc}; display:flex; align-items:center; justify-content:center; color:${p ? PINK[p] : t.cellText}; font:700 ${r(cs * 0.3)}px/1 ${sans()}; letter-spacing:.02em;`, text: p });
    }
  let sum = 0, wm = 1;
  const parts = [];
  for (let x = 0;x < word.length; x++) {
    const p = PREMIUM[x], v = VALUES[word[x]], lm = p === "DL" ? 2 : p === "TL" ? 3 : 1;
    wm *= p === "DW" ? 2 : p === "TW" ? 3 : 1;
    sum += v * lm;
    parts.push(lm > 1 ? `${word[x]} ${v}×${lm}` : `${word[x]} ${v}`);
  }
  const math = `${parts.join(" + ")} = ${sum}${wm > 1 ? `, then ×${wm} for the word = ${sum * wm}` : ""}`;
  return {
    grid: { style: `display:grid; grid-template-columns:repeat(5, ${cs}px); gap:2px; padding:2px; background:${t.board}; border-radius:6px; width:max-content; margin:16px 0 8px;`, children: cells },
    math: { style: `color:${t.text}; ${font(14, 600)} ${NUM}`, text: `${word} scores ${sum * wm}: ${math}.` }
  };
}
function rulesChildren(tab, t, w) {
  const out = [];
  const { basics, scoring } = rulesSplit();
  if (tab === "basics") {
    basics.forEach((s, k) => out.push(...para(t, s)));
    if (out[0])
      out[0].style = out[0].style.replace("margin:20px", "margin:4px");
  }
  if (tab === "scoring") {
    out.push({ style: `margin:4px 0 0; color:${t.text2}; ${font(14)} max-width:68ch;`, text: "Letter bonuses count first, then word bonuses, and only on the turn a tile is laid on them." });
    const ex = excerpt(t, Math.min(48, Math.floor((w - 12) / 5)));
    out.push(ex.grid, ex.math);
    for (const p of ["TW", "DW", "TL", "DL"])
      out.push({ style: `display:flex; align-items:center; gap:12px; margin-top:8px;`, children: [
        { style: `width:32px; height:32px; flex:none; border-radius:3px; background:${t[p.toLowerCase()]}; color:${PINK[p]}; display:flex; align-items:center; justify-content:center; font:700 11px/1 ${sans()};`, text: p },
        { style: `color:${t.text}; ${font(14)}`, text: `${PNAME[p]}: ${p[0] === "T" ? "×3" : "×2"} the ${p[1] === "W" ? "whole word" : "letter on it"}.` }
      ] });
    scoring.forEach((s) => out.push(...para(t, s)));
    out.push(...para(t, { head: "Bingo", body: "Lay all seven tiles in one turn for 50 extra points." }));
  }
  if (tab === "two") {
    const two = U.TXT?.TWO || [];
    out.push({ style: `margin:4px 0 12px; color:${t.text2}; ${font(14)} max-width:68ch;`, text: two.length ? `All ${two.length} two-letter words this game accepts. Learn them first: they let you play alongside other words.` : "Loading the word list…" });
    out.push({ style: `display:grid; grid-template-columns:repeat(auto-fill, minmax(48px, 1fr)); gap:6px; max-width:${Math.min(w, 560)}px;`, children: two.map((x) => ({ style: `height:28px; border-radius:6px; background:${t.surface2}; border:1px solid ${t.line}; display:flex; align-items:center; justify-content:center; color:${/[JQXZ]/.test(x) ? t.accent : t.text}; ${font(14, 600)} letter-spacing:.04em;`, text: x })) });
    out.push({ style: `margin-top:12px; color:${t.text3}; ${font(12)}`, text: "Gold: words with a J, Q, X or Z." });
  }
  if (tab === "tips") {
    (U.TXT?.TIPS || []).forEach((tip, k) => out.push({ style: `display:flex; gap:12px; margin-top:${k ? 12 : 4}px; max-width:68ch;`, children: [
      { style: `flex:none; width:24px; color:${t.text3}; ${font(14, 600)} ${NUM} text-align:right;`, text: String(k + 1) },
      { style: `color:${t.text}; ${font(14)}`, text: tip }
    ] }));
    const facts = U.TXT?.FACTS || [];
    if (facts.length) {
      out.push({ style: `margin:24px 0 4px; color:${t.text}; ${font(20, 600)}`, text: "Did you know" });
      facts.forEach((x) => out.push({ style: `margin-top:8px; color:${t.text2}; ${font(14)} max-width:68ch;`, text: x }));
    }
  }
  out.push({ style: "height:16px; flex:none;" });
  return out;
}
const QW = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
function hooks(w) {
  const C = U.chk, h = C.hk[w];
  if (h)
    return h;
  const fr = [], bk = [];
  for (const l of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
    if (isWord(l + w))
      fr.push(l);
    if (isWord(w + l))
      bk.push(l);
  }
  return C.hk[w] = { fr, bk };
}
function checkTab(f, c, y, t) {
  const C = U.chk ||= { w: "", at: 0, def: {}, hk: {} };
  const edit = (w) => {
    if (w !== C.w) {
      C.w = w;
      C.at = U.T;
    }
  };
  for (const l of "abcdefghijklmnopqrstuvwxyz")
    if (kp(l) && C.w.length < 15)
      edit(C.w + l.toUpperCase());
  if (kp("back") && C.w)
    edit(C.w.slice(0, -1));
  const touch = f.phone || pointer.touch;
  const fh = 56, cw = C.w ? 88 : 0, fw = c.w - (cw ? cw + 8 : 0);
  B("ckfield", `position:absolute; left:${c.x}px; top:${r(y)}px; width:${r(fw)}px; height:${fh}px; border-radius:12px; background:${t.surface3}; border:1px solid ${t.lineStrong}; z-index:5;`);
  const w = C.w, n = w.length;
  if (!n)
    B("ckph", `position:absolute; left:${c.x + 16}px; top:${r(y)}px; width:${r(fw - 32)}px; height:${fh}px; display:flex; align-items:center; color:${t.text3}; ${font(16)} z-index:6; pointer-events:none;`, touch ? "Tap letters below" : "Type a word");
  const s = Math.max(16, Math.min(36, Math.floor((fw - 24) / Math.max(n, 4)) - 3));
  for (let i = 0;i < n; i++)
    tile("ckt" + i, c.x + 12 + i * (s + 3), y + (fh - s) / 2, s, w[i], 7);
  B("ckcaret", `position:absolute; left:${r(c.x + 12 + n * (s + 3) + (n ? 0 : 0))}px; top:${r(y + (fh - s) / 2)}px; width:2px; height:${r(s)}px; background:${t.accent}; z-index:7; pointer-events:none; ${n ? "" : "opacity:0;"}`);
  if (cw) {
    const clear = () => {
      edit("");
      S("tap");
    };
    focusable(c.x + fw + 8, y + 8, cw, 40, clear);
    if (hit(button("ckclear", c.x + fw + 8, y + 8, cw, 40, "Clear", "ghost", true, 14)))
      clear();
  }
  let yy = y + fh + 16;
  let head = "", col = t.text2, note = "";
  if (n < 2) {
    head = n ? "Keep typing" : "";
    note = n ? "" : "Any word from two to fifteen letters. Same word list as the game (ENABLE).";
  } else if (!ready()) {
    head = "Loading the word list…";
  } else {
    const ok = isWord(w), pts = [...w].reduce((a, l) => a + (VALUES[l] || 0), 0);
    head = ok ? `${w} is a valid word` : `${w} is not in the word list`;
    col = ok ? t.success : t.error;
    note = ok ? `${pts} points face value, before bonuses` : "It would be challenged off the board.";
    if (ok && C.def[w] === undefined && U.T - C.at > 0.6 && U.DEF?.define) {
      C.def[w] = null;
      U.DEF.define(w).then((d) => {
        C.def[w] = d || "";
      }).catch(() => {
        C.def[w] = "";
      });
    }
    if (ok)
      note += C.def[w] ? "" : "";
  }
  if (head) {
    B("ckhead", `position:absolute; left:${c.x}px; top:${r(yy)}px; width:${c.w}px; color:${col}; ${font(20, 600)} z-index:5; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;`, head);
    yy += 26 + 4;
  }
  if (note) {
    B("cknote", `position:absolute; left:${c.x}px; top:${r(yy)}px; width:${c.w}px; color:${t.text2}; ${font(14)} ${NUM} z-index:5;`, note);
    yy += 20 + 12;
  }
  if (n >= 2 && ready() && isWord(w)) {
    const d = C.def[w];
    const dt = d ? d : d === "" ? "No definition came back." : "Looking up the meaning…";
    B("ckdef", `position:absolute; left:${c.x}px; top:${r(yy)}px; width:${Math.min(c.w, 560)}px; color:${d ? t.text : t.text3}; ${font(14)} z-index:5; max-height:60px; overflow:hidden;`, dt);
    yy += (d && d.length > 60 && c.w < 480 ? 40 : 20) + 16;
  }
  if (n >= 2 && ready()) {
    const h = hooks(w), ts = 28;
    [["Add in front", h.fr, "f"], ["Add at the end", h.bk, "b"]].forEach(([lab, ls, id]) => {
      B("ckhc" + id, `position:absolute; left:${c.x}px; top:${r(yy)}px; width:${c.w}px; ${CAP()} z-index:5;`, lab);
      yy += 20;
      if (!ls.length) {
        B("ckhn" + id, `position:absolute; left:${c.x}px; top:${r(yy)}px; width:${c.w}px; color:${t.text3}; ${font(14)} z-index:5;`, "None");
        yy += 20 + 12;
        return;
      }
      const per = Math.max(1, Math.floor((c.w + 4) / (ts + 4)));
      ls.forEach((l, i) => tile(`ckh${id}${i}`, c.x + i % per * (ts + 4), yy + Math.floor(i / per) * (ts + 4), ts, l, 6));
      yy += Math.ceil(ls.length / per) * (ts + 4) + 12;
    });
  }
  if (touch) {
    const g = 4, kh = 44, kw = Math.floor((c.w - 9 * g) / 10), ky0 = f.y1 - (f.phone ? 16 : 24) - 3 * kh - 2 * g;
    QW.forEach((row, ri) => {
      const extra = ri === 2 ? 1 : 0, cnt = row.length + extra, rowW = cnt * kw + (cnt - 1) * g + (extra ? kw * 0.6 : 0);
      let kx = c.x + (c.w - rowW) / 2;
      const ky = ky0 + ri * (kh + g);
      for (const l of row) {
        if (hit(button("ckk" + l, kx, ky, kw, kh, l, "secondary", true, 16)) && C.w.length < 15) {
          edit(C.w + l);
          S("tap");
        }
        kx += kw + g;
      }
      if (extra && hit(button("ckkdel", kx, ky, kw * 1.6, kh, "Del", "secondary", C.w.length > 0, 14))) {
        edit(C.w.slice(0, -1));
        S("tap");
      }
    });
    B("ckkline", `position:absolute; left:${c.x}px; top:${r(ky0 - 12)}px; width:${c.w}px; height:1px; background:${t.line}; z-index:5;`);
  }
}
export function pageRules() {
  const f = frame(), t = T();
  drawBackdrop();
  focusStart();
  const c = column(f, 640);
  const back = () => go(U.G && !U.G.over ? "game" : "title");
  let y = header(f, c, "How to play", back);
  if (!y)
    return;
  const tab = U.rulesTab || "basics";
  const narrow = c.w < 520, n = TABS.length;
  const tw = TABS.map(([, a, b]) => (narrow ? b : a).length * 7.6 + 24);
  const scale = Math.min(1, c.w / tw.reduce((a, b) => a + b, 0));
  let tx = c.x;
  B("rtabline", `position:absolute; left:${c.x}px; top:${r(y + 39)}px; width:${c.w}px; height:1px; background:${t.line}; z-index:5;`);
  const ti = TABS.findIndex((x) => x[0] === tab);
  const setTab = (d) => {
    const j = ti + d;
    if (j >= 0 && j < n) {
      U.rulesTab = TABS[j][0];
      S("tap");
    }
  };
  TABS.forEach(([id, a, b], k) => {
    const on = id === tab, w = r(tw[k] * scale);
    const tb = B("rtab" + k, `position:absolute; left:${r(tx)}px; top:${r(y)}px; width:${w}px; height:40px; display:flex; align-items:center; justify-content:center; color:${on ? t.text : t.text2}; ${font(14, on ? 600 : 500)} white-space:nowrap; cursor:pointer; z-index:6; transition: color 120ms; &:hover { color:${t.text} } &:active { transform:scale(.97) }`, narrow ? b : a, true);
    if (on) {
      B("rtabbar", `position:absolute; left:${r(tx + 8)}px; top:${r(y + 38)}px; width:${w - 16}px; height:2px; border-radius:1px; background:${t.accent}; z-index:7; transition: left 180ms ${EASE()}, width 180ms ${EASE()};`);
      focusable(tx, y, w, 40, () => {}, setTab);
    }
    if (hit(tb) && !on) {
      U.rulesTab = id;
      S("tap");
    }
    tx += w;
  });
  const onTabs = U._fi >= 0 && U._fi === U._fl.length - 1;
  if (!onTabs && kp("right"))
    setTab(1);
  if (!onTabs && kp("left"))
    setTab(-1);
  y += 40 + 12;
  if (tab === "check") {
    checkTab(f, c, y, t);
    focusEnd();
    return;
  }
  const ph = f.phone ? 48 : 44, py = f.y1 - ph - (f.phone ? 16 : 24);
  const pw = f.phone ? c.w : 240;
  const practice = () => {
    S("tap");
    U.prefs = { ...U.prefs || {}, coach: "every" };
    U.coachMarks = true;
    try {
      K.savePrefs?.();
    } catch {}
    U.mode = "solo";
    U.level = "easy";
    newGameNow("solo", "easy");
  };
  focusable(c.x, py, pw, ph, practice);
  if (hit(button("rpractice", c.x, py, pw, ph, "Practice on the board", "primary", true, 16))) {
    practice();
    return;
  }
  const h = py - 12 - y;
  const ck = `${tab}|${c.w}|${U.TXT ? 1 : 0}|${U.prefs?.big ? 1 : 0}`;
  if (U.rulesKey !== ck) {
    U.rulesKey = ck;
    U.rulesN = (U.rulesN || 0) + 1;
  }
  BX("rbody" + U.rulesN, `position:absolute; left:${c.x}px; top:${r(y)}px; width:${c.w}px; height:${r(h)}px; overflow-y:auto; overflow-x:hidden; display:flex; flex-direction:column; align-items:flex-start; z-index:5; scrollbar-width:thin; scrollbar-color:${t.surface3} transparent; ${rise(0)}`, rulesChildren(tab, t, c.w));
  B("rfoot", `position:absolute; left:${c.x}px; top:${r(py - 12)}px; width:${c.w}px; height:1px; background:${t.line}; z-index:5;`);
  focusEnd();
}
function countUp(v, d = 0) {
  const k = reduced() ? 1 : Math.min(1, (U.T - U.pageAt) / 0.45), e = 1 - Math.pow(1 - k, 3);
  return (v * e).toFixed(d);
}
function histDate(at) {
  const ms = typeof at === "number" ? at : Date.parse(at || "");
  if (!isFinite(ms))
    return "";
  const d = dayNum(ms), now = Date.now();
  if (d === dayNum(now))
    return "Today";
  if (d === dayNum(now - 86400000))
    return "Yesterday";
  const x = new Date(ms);
  return MON[x.getUTCMonth()] + " " + x.getUTCDate();
}
function statsHistory(f, c, y, t, st) {
  const bl = st.byLevel || {};
  B("shcap0", `position:absolute; left:${c.x}px; top:${r(y)}px; width:${c.w}px; ${CAP()} z-index:5;`, "Vs Purl by level");
  y += 24;
  const gap = 8, cw3 = (c.w - 2 * gap) / 3, ch3 = f.phone ? 72 : 80;
  LV.forEach((lv, k) => {
    const s = bl[lv] || {}, gm = s.games | 0, wn = s.wins | 0, x = c.x + k * (cw3 + gap), a = rise(20 + k * 25);
    B("shl" + k, `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${r(cw3)}px; height:${ch3}px; border-radius:12px; background:${t.surface}; border:1px solid ${t.line}; z-index:5; ${a}`);
    B("shlc" + k, `position:absolute; left:${r(x + 12)}px; top:${r(y + 12)}px; width:${r(cw3 - 24)}px; ${CAP()} z-index:6; ${a}`, LEVEL_NAME[lv]);
    B("shlv" + k, `position:absolute; left:${r(x + 12)}px; top:${r(y + 28)}px; width:${r(cw3 - 24)}px; color:${gm ? t.text : t.text3}; ${font(f.phone ? 20 : 28, 700)} ${NUM} z-index:6; ${a}`, gm ? countUp(100 * wn / gm) + "%" : "–");
    B("shln" + k, `position:absolute; left:${r(x + 12)}px; top:${r(y + ch3 - 20)}px; width:${r(cw3 - 24)}px; color:${t.text3}; ${font(11)} ${NUM} white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:6; ${a}`, gm ? `${wn} of ${gm} won` : "No games");
  });
  y += ch3 + 24;
  const H = Array.isArray(st.history) ? st.history.slice().reverse().slice(0, 20) : [];
  B("shcap1", `position:absolute; left:${c.x}px; top:${r(y)}px; width:${c.w}px; ${CAP()} z-index:5;`, H.length ? `Recent games · ${H.length}` : "Recent games");
  y += 24;
  if (!H.length) {
    B("shnone", `position:absolute; left:${c.x}px; top:${r(y)}px; width:${Math.min(c.w, 420)}px; color:${t.text2}; ${font(14)} z-index:5;`, "Games you finish from now on are listed here, newest first.");
    return;
  }
  const rows = H.map((g, i) => {
    const you = g.you | 0, them = g.them | 0, pass = g.mode === "pass";
    const won = g.won ?? you > them, tie = you === them;
    const res = pass ? tie ? "Tie" : you > them ? "P1 won" : "P2 won" : tie ? "Tie" : won ? "Won" : "Lost";
    const rc = pass || tie ? t.text2 : won ? t.success : t.error;
    const what = g.mode === "solo" ? `Solo · ${LEVEL_NAME[g.level] || "Purl"}` : MODE_NAME[g.mode] || "Game";
    const best = g.best?.word ? `best ${String(g.best.word).toUpperCase()} ${g.best.score ?? ""}`.trim() : "";
    const bg = g.bingos | 0;
    const sub = [histDate(g.at), best, bg ? `${bg} bingo${bg > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ");
    return { style: `display:flex; align-items:center; gap:12px; width:100%; min-height:56px; padding:8px 4px; flex:none; ${i ? `border-top:1px solid ${t.line};` : ""}`, children: [
      { style: `flex:1; min-width:0; display:flex; flex-direction:column; gap:2px;`, children: [
        { style: `color:${t.text}; ${font(14, 600)} white-space:nowrap; overflow:hidden; text-overflow:ellipsis;`, text: what },
        { style: `color:${t.text2}; ${font(12)} ${NUM} white-space:nowrap; overflow:hidden; text-overflow:ellipsis;`, text: sub }
      ] },
      { style: `flex:none; color:${t.text}; ${font(16, 600)} ${NUM} text-align:right;`, text: `${you}–${them}` },
      { style: `flex:none; width:60px; height:24px; border-radius:6px; background:${t.surface2}; border:1px solid ${t.line}; display:flex; align-items:center; justify-content:center; color:${rc}; ${font(12, 600)}`, text: res }
    ] };
  });
  rows.push({ style: "height:8px; flex:none;" });
  const hk = `${H.length}|${H[0]?.at}|${c.w}|${U.prefs?.big ? 1 : 0}`;
  if (U.histKey !== hk) {
    U.histKey = hk;
    U.histN = (U.histN || 0) + 1;
  }
  const h = f.y1 - (f.phone ? 16 : 24) - y;
  BX("shlist" + U.histN, `position:absolute; left:${c.x}px; top:${r(y)}px; width:${c.w}px; height:${r(Math.max(80, h))}px; overflow-y:auto; overflow-x:hidden; display:flex; flex-direction:column; z-index:5; scrollbar-width:thin; scrollbar-color:${t.surface3} transparent; ${rise(60)}`, rows);
}
export function pageStats() {
  const f = frame(), t = T(), st = U.stats || {};
  drawBackdrop();
  focusStart();
  const c = column(f, 760);
  let y = header(f, c, "Stats", () => go("title"));
  if (!y)
    return;
  const g = st.games || 0;
  if (!g) {
    B("stempty", `position:absolute; left:${c.x}px; top:${r(y)}px; width:${Math.min(c.w, 420)}px; color:${t.text2}; ${font(16)} z-index:5; ${rise(40)}`, "No games yet. Finish a game and your record shows up here: wins, streaks, your best move.");
    const pw = f.phone ? c.w : 200, ph = f.phone ? 48 : 44;
    focusable(c.x, y + 72, pw, ph, () => go("modes"));
    if (hit(button("stplay", c.x, y + 72, pw, ph, "Play", "primary", true, 16))) {
      go("modes");
      return;
    }
    focusEnd(() => go("modes"));
    return;
  }
  const stab = U.statsTab === "history" ? "history" : "overview";
  const STABS = [["overview", "Overview"], ["history", "History"]];
  B("sttabline", `position:absolute; left:${c.x}px; top:${r(y + 39)}px; width:${c.w}px; height:1px; background:${t.line}; z-index:5;`);
  const setST = (id) => {
    if (U.statsTab !== id) {
      U.statsTab = id;
      S("tap");
    }
  };
  let sx0 = c.x;
  STABS.forEach(([id, label], k) => {
    const on = id === stab, w = label.length * 8 + 32;
    const tb = B("sttab" + k, `position:absolute; left:${r(sx0)}px; top:${r(y)}px; width:${w}px; height:40px; display:flex; align-items:center; justify-content:center; color:${on ? t.text : t.text2}; ${font(14, on ? 600 : 500)} white-space:nowrap; cursor:pointer; z-index:6; transition: color 120ms; &:hover { color:${t.text} } &:active { transform:scale(.97) }`, label, true);
    if (on) {
      B("sttabbar", `position:absolute; left:${r(sx0 + 8)}px; top:${r(y + 38)}px; width:${w - 16}px; height:2px; border-radius:1px; background:${t.accent}; z-index:7; transition: left 180ms ${EASE()}, width 180ms ${EASE()};`);
      focusable(sx0, y, w, 40, () => {}, (d) => setST(d > 0 ? "history" : "overview"));
    }
    if (hit(tb))
      setST(id);
    sx0 += w;
  });
  const onST = U._fi >= 0 && U._fi === U._fl.length - 1;
  if (!onST && kp("right"))
    setST("history");
  if (!onST && kp("left"))
    setST("overview");
  y += 40 + 16;
  if (stab === "history") {
    statsHistory(f, c, y, t, st);
    focusEnd();
    return;
  }
  const items = [
    ["Games", g, 0],
    ["Wins", st.wins || 0, 0],
    ["Win rate", g ? 100 * (st.wins || 0) / g : 0, 0, "%"],
    ["Streak", st.streak || 0, 0, "", st.bestStreak ? `Best ${st.bestStreak}` : ""],
    ["Average score", st.totalScore ? st.totalScore / g : 0, 0],
    ["High score", st.high || 0, 0],
    ["Bingos per game", (st.bingos || 0) / g, 2],
    ["Avg below best", st.avgLost || 0, 1, "", st.turnsRated ? `${st.turnsRated} turns rated` : "Points a turn"]
  ];
  const per = f.phone && c.w < 600 ? 2 : 4, gap = 8;
  const tw = (c.w - gap * (per - 1)) / per, th = f.short || f.phone ? 76 : 88;
  items.forEach(([label, v, d, unit, note], k) => {
    const x = c.x + k % per * (tw + gap), yy = y + Math.floor(k / per) * (th + gap), a = rise(20 + k * 25);
    B("stc" + k, `position:absolute; left:${r(x)}px; top:${r(yy)}px; width:${r(tw)}px; height:${th}px; border-radius:12px; background:${t.surface}; border:1px solid ${t.line}; z-index:5; ${a}`);
    B("stl" + k, `position:absolute; left:${r(x + 16)}px; top:${r(yy + 14)}px; width:${r(tw - 32)}px; ${CAP()} white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:6; ${a}`, label);
    B("stv" + k, `position:absolute; left:${r(x + 16)}px; top:${r(yy + (th < 88 ? 27 : 32))}px; width:${r(tw - 32)}px; color:${k === 1 ? t.accent : t.text}; ${font(28, 700)} ${NUM} z-index:6; ${a}`, countUp(v, d) + (unit || ""));
    if (note && !f.short)
      B("stn" + k, `position:absolute; left:${r(x + 16)}px; top:${r(yy + th - (th < 88 ? 17 : 20))}px; width:${r(tw - 32)}px; color:${t.text3}; ${font(11)} white-space:nowrap; overflow:hidden; z-index:6; ${a}`, note);
  });
  y += Math.ceil(items.length / per) * (th + gap) + 16;
  const bm = st.bestMove || (st.bestWord ? { word: st.bestWord, score: st.bestWordScore } : null);
  const lg = typeof st.longest === "string" ? { word: st.longest } : st.longest || null;
  const rows = [
    ["Best move", bm, bm ? [bm.coord, bm.score ? `${bm.score} points` : ""].filter(Boolean).join(" · ") : ""],
    ["Longest word", lg, lg?.word ? [lg.coord, `${lg.word.length} letters`].filter(Boolean).join(" · ") : ""]
  ];
  const side = c.w >= 300, rw = side ? (c.w - 16) / 2 : c.w;
  rows.forEach(([label, m, note], k) => {
    const x = c.x + (side ? k * (rw + 16) : 0), yy = y + (side ? 0 : k * 84), a = rise(240 + k * 40);
    B("sbcap" + k, `position:absolute; left:${r(x)}px; top:${r(yy)}px; width:${r(rw)}px; ${CAP()} z-index:5; ${a}`, label);
    const word = (m?.word || "").replace(/[^A-Za-z]/g, "");
    if (!word) {
      B("sbnone" + k, `position:absolute; left:${r(x)}px; top:${r(yy + 24)}px; width:${r(rw)}px; color:${t.text3}; ${font(14)} z-index:5;`, "Not yet");
      return;
    }
    const s = Math.max(12, Math.min(32, Math.floor((rw - 3 * (word.length - 1)) / word.length)));
    for (let j = 0;j < word.length; j++)
      tile(`sbt${k}_${j}`, x + j * (s + 3), yy + 22, s, word[j], 6, a);
    B("sbn" + k, `position:absolute; left:${r(x)}px; top:${r(yy + 22 + s + 6)}px; width:${r(rw)}px; color:${t.text2}; ${font(14)} ${NUM} z-index:5; ${a}`, note);
  });
  const ry = y + (side ? 84 : 2 * 84) + 8;
  const armed = U._resetAt !== undefined && U.T - U._resetAt < 3;
  const rw2 = armed ? 200 : 140, rh = f.phone ? 44 : 40;
  const reset = () => {
    if (!armed) {
      U._resetAt = U.T;
      S("tap");
      return;
    }
    U._resetAt = undefined;
    S("tap");
    U.stats = { games: 0, wins: 0, best: 0, bestWord: "", bestWordScore: 0, high: 0, bingos: 0 };
    try {
      K.saveStats?.();
    } catch (e) {
      console.error("saveStats", e);
    }
  };
  focusable(c.x, ry, rw2, rh, reset);
  if (hit(button("streset", c.x, ry, rw2, rh, armed ? pointer.touch ? "Tap again to reset" : "Press again to reset" : "Reset stats", armed ? "armed" : "danger", true, 14)))
    reset();
  focusEnd();
}
const SHOP_IMG = {
  hints: "cdn/value.d2738d38dd2bd782c6ce86dc17f99039c2a528b3ba20e13150c092c01387f9b9.png",
  tip: "cdn/value.eb84a5582952efefb8426be848dea87b80ab92d3c1ca42edd2649fa906b0a897.png"
};
const PRICE = { tiles: 150, hints10: 50 };
function sampleTile(key, x, y, s, l, set) {
  B(key, `position:absolute; left:${r(x)}px; top:${r(y)}px; width:${s}px; height:${s}px; border-radius:${Math.max(3, r(s * 0.12))}px; background:${set.tile}; border-bottom:1px solid ${set.tileEdge}; box-shadow: inset 0 -2px 0 rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.35); display:flex; align-items:center; justify-content:center; color:${set.tileInk}; font:600 ${r(s * 0.58)}px/1 ${serif()}; pointer-events:none; z-index:7;`, l);
  B(key + "v", `position:absolute; left:${r(x + s * 0.6)}px; top:${r(y + s * 0.64)}px; width:${r(s * 0.32)}px; text-align:right; font:600 ${r(Math.max(7, s * 0.24))}px/1 ${sans()}; color:${set.tileVal}; pointer-events:none; z-index:8;`, String(VALUES[l] ?? ""));
}
function buy(thing) {
  S("tap");
  try {
    open("spawn:buy/" + thing);
  } catch (e) {
    K.say?.("The shop is not open here");
  }
}
export function pageShop() {
  const f = frame(), t = T();
  drawBackdrop();
  focusStart();
  const back = () => go(U.shopFrom === "game" && U.G ? "game" : "title");
  const c = column(f, 720);
  let y = header(f, c, "Shop", back);
  if (!y)
    return;
  if (U._wantTiles && K.hasTiles(U._wantTiles)) {
    U.prefs.tiles = U._wantTiles;
    U._wantTiles = null;
    K.savePrefs();
    S("valid");
  }
  const tips = K.countThing("tip"), hints = K.extraHints();
  if (U._tipsSeen === undefined)
    U._tipsSeen = tips;
  if (tips > U._tipsSeen) {
    U._tipsSeen = tips;
    U._thanksAt = U.T;
    S("win");
  }
  if (U._hintsSeen !== undefined && hints > U._hintsSeen)
    S("valid");
  U._hintsSeen = hints;
  const wide = c.w >= 600, cap = (k, yy, text) => B(k, `position:absolute; left:${c.x}px; top:${r(yy)}px; width:${c.w}px; ${CAP()} z-index:5;`, text);
  cap("shc1", y, "Tile sets");
  y += 22;
  const cols = wide ? 4 : 2, gap = 8, cw = (c.w - gap * (cols - 1)) / cols, ch = 136;
  K.TILE_IDS.forEach((id, k) => {
    const set = K.TILESETS[id], x = c.x + k % cols * (cw + gap), yy = y + Math.floor(k / cols) * (ch + gap);
    const on = (K.hasTiles(U.prefs?.tiles) ? U.prefs.tiles : "maple") === id, owned = K.hasTiles(id);
    B("shcard" + k, `position:absolute; left:${r(x)}px; top:${r(yy)}px; width:${r(cw)}px; height:${ch}px; background:${t.surface}; border:1px solid ${on ? t.accent : t.line}; border-radius:12px; z-index:5;`);
    "ABC".split("").forEach((l, j) => sampleTile(`shs${k}_${j}`, x + 12 + j * 32, yy + 12, 28, l, set));
    B("shn" + k, `position:absolute; left:${r(x + 12)}px; top:${r(yy + 48)}px; width:${r(cw - 24)}px; color:${t.text}; ${font(16, 600)} z-index:6;`, set.name);
    B("shsb" + k, `position:absolute; left:${r(x + 12)}px; top:${r(yy + 70)}px; width:${r(cw - 24)}px; color:${t.text2}; ${font(12)} white-space:nowrap; overflow:hidden; text-overflow:ellipsis; z-index:6;`, set.sub);
    const label = on ? "In use" : owned ? "Use" : `Unlock · ${PRICE.tiles}`;
    const act = () => {
      if (on)
        return;
      if (owned) {
        U.prefs.tiles = id;
        K.savePrefs();
        S("valid");
      } else {
        U._wantTiles = id;
        buy(set.sell);
      }
    };
    focusable(x + 12, yy + 90, cw - 24, 34, act);
    if (hit(button("shb" + k, x + 12, yy + 90, cw - 24, 34, label, on ? "ghost" : owned ? "secondary" : "primary", !on, 14)))
      act();
  });
  y += Math.ceil(K.TILE_IDS.length / cols) * (ch + gap) + 8;
  const rows = [
    { k: "hints", img: SHOP_IMG.hints, title: "10 hints", sub: hints ? `You have ${hints} extra. They start when a game's 3 free hints run out.` : "For when a game's 3 free hints run out. Not used online.", label: `Buy · ${PRICE.hints10}`, act: () => buy("hints10") },
    { k: "tip", img: SHOP_IMG.tip, title: U._thanksAt && U.T - U._thanksAt < 6 ? "Thank you!" : "Tip jar", sub: tips ? `You've tipped ${tips} time${tips > 1 ? "s" : ""}. It keeps the game growing.` : "Enjoying I-Scrabble? Pay what you want.", label: "Tip", act: () => buy("tip") }
  ];
  const rw = wide ? (c.w - gap) / 2 : c.w, rh = 76;
  rows.forEach((o, k) => {
    const x = c.x + (wide ? k * (rw + gap) : 0), yy = y + (wide ? 0 : k * (rh + gap)), bw = 96;
    B("shr" + k, `position:absolute; left:${r(x)}px; top:${r(yy)}px; width:${r(rw)}px; height:${rh}px; background:${t.surface}; border:1px solid ${t.line}; border-radius:12px; z-index:5;`);
    B("shri" + k, `position:absolute; left:${r(x + 10)}px; top:${r(yy + 10)}px; width:56px; height:56px; border-radius:10px; background:url("${o.img}") center/cover no-repeat; z-index:6; pointer-events:none;`);
    B("shrt" + k, `position:absolute; left:${r(x + 76)}px; top:${r(yy + 12)}px; width:${r(rw - 76 - bw - 20)}px; color:${t.text}; ${font(16, 600)} z-index:6;`, o.title);
    B("shrs" + k, `position:absolute; left:${r(x + 76)}px; top:${r(yy + 34)}px; width:${r(rw - 76 - bw - 20)}px; height:32px; color:${t.text2}; ${font(12)} overflow:hidden; z-index:6;`, o.sub);
    focusable(x + rw - bw - 12, yy + 20, bw, 36, o.act);
    if (hit(button("shrb" + k, x + rw - bw - 12, yy + 20, bw, 36, o.label, "primary", true, 14)))
      o.act();
  });
  focusEnd(back);
}
