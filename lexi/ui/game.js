import { N, CENTER, VALUES, COUNTS, newBag, draw, judge } from "../rules.js";
import { isWord, ready, LIST } from "../dict.js";
import { U, S, clamp, go, pick, saveStats, say, seeded, today, tryLoad, extraHints as K_extraHints, spendExtraHint as K_spendExtraHint } from "./core.js";
import * as NET from "../net/client.js";
import { award, post } from "../feats.js";
export function featsForPlay(res) {
  try {
    award("first-word");
    if (res.bingo)
      award("first-bingo");
    if (res.total >= 50)
      award("big-play");
    if (res.words.some((w) => w.word.includes("Q")))
      award("qu-play");
    if (res.words.some((w) => w.word.length >= 8))
      award("long-word");
  } catch {}
}
export function newGame(m, lv) {
  U.mode = m;
  U.level = lv;
  const rand = m === "daily" ? seeded(today()) : Math.random;
  const bag = newBag(rand);
  const you = { name: m === "pass" ? "Player 1" : me?.name || "You", kind: "human", rack: [], score: 0, words: [], tiles: 0, bingos: 0 };
  const two = m === "pass" ? { name: "Player 2", kind: "human", rack: [], score: 0, words: [], tiles: 0, bingos: 0 } : { name: "Purl", kind: "bot", rack: [], score: 0, words: [], tiles: 0, bingos: 0 };
  draw(bag, you.rack);
  draw(bag, two.rack);
  sortRack(you);
  if (m === "pass")
    sortRack(two);
  U.G = {
    board: new Array(225).fill(null),
    bag,
    players: [you, two],
    turn: 0,
    pending: [],
    sel: -1,
    scoreless: 0,
    over: false,
    hints: 3,
    radars: 3,
    radarSet: null,
    radarAt: -9,
    review: [],
    rate: null,
    confirm: null,
    queued: false,
    arrow: null,
    typed: [],
    zoom: false,
    pan: { x: 3, y: 3 },
    touch: CENTER,
    last: null,
    log: [],
    botAt: 0,
    botLine: "",
    def: null,
    invalidAt: -9,
    preview: null,
    turns: 0,
    moves: [],
    passWarn: 0,
    botAnim: null,
    _snap: null,
    _undo: null,
    practice: m === "daily" && dailyDone(),
    clock: (U.clockMin || 0) > 0 ? [U.clockMin * 60, U.clockMin * 60] : null,
    _ckT: null,
    _fitFor: -1
  };
  U.overlay = null;
  U.picker = null;
  U.toast = null;
  U.fx = [];
  U.drag = null;
  go("game");
  if (m === "pass") {
    U.page = "game";
  }
  U._saveSig = null;
  U._saveDue = 0;
  turnStart();
  if (U.G.practice)
    say("Today's Daily is played. This one is practice.");
}
export function sortRack(p) {
  if (!(U.prefs?.autoSort ?? false) || !p || p.kind !== "human")
    return;
  p.rack.sort((a, b) => (a === "?") - (b === "?") || (a < b ? -1 : a > b ? 1 : 0));
}
const PERSIST = ["board", "bag", "players", "turn", "scoreless", "turns", "log", "moves", "review", "lastMove", "last", "events", "botLine"];
function snapshot() {
  const G = U.G, o = {};
  for (const k of PERSIST)
    o[k] = G[k] === undefined ? undefined : JSON.parse(JSON.stringify(G[k] ?? null));
  return o;
}
function turnStart() {
  const G = U.G;
  if (!G || G.over || cur().kind !== "human")
    return;
  G._undo = G._snap;
  G._snap = snapshot();
}
export function canTakeBack() {
  const G = U.G;
  return !!(G && !G.over && U.mode === "solo" && G._undo && humanTurn() && !U.drag && !U.picker);
}
export function takeBack() {
  if (!canTakeBack())
    return false;
  const G = U.G, d = G._undo;
  for (const k of PERSIST)
    if (d[k] !== undefined)
      G[k] = JSON.parse(JSON.stringify(d[k]));
  Object.assign(G, { pending: [], preview: null, sel: -1, arrow: null, typed: [], radarSet: null, def: null, rate: null, confirm: null, queued: false, botAnim: null, invalidAt: -9 });
  G.passWarn = 6 - G.scoreless <= 2 ? 6 - G.scoreless : 0;
  G._snap = d;
  G._undo = null;
  U.fx = [];
  U.overlay = null;
  G.botLine = "Fine, we'll unpick that row.";
  S("recall");
  say("Move taken back");
  saveGame();
  return true;
}
export const cur = () => U.G.players[U.G.turn];
export const humanTurn = () => {
  const h = !!(U.G && !U.G.over && cur().kind === "human" && !U.G.net?.sent);
  if (U.G)
    tick(h);
  return h;
};
function tick(human) {
  const G = U.G, t = U.T ?? 0;
  if (G.botAnim && t - G.botAnim.at > G.botAnim.gap * G.botAnim.tiles.length + 0.6)
    G.botAnim = null;
  clockTick(t);
  if (human)
    noFit(t);
  if (!human || t - (U._saveChk ?? -9) < 0.25)
    return;
  U._saveChk = t;
  const sig = G.turns + "|" + cur().rack.join("") + "|" + G.pending.map((p) => p.i + p.l + (p.blank ? "*" : "")).join(",");
  if (U._saveSig == null)
    U._saveSig = sig;
  if (sig !== U._saveSig) {
    U._saveSig = sig;
    U._saveDue = t + 1;
  }
  if (U._saveDue && t >= U._saveDue) {
    U._saveDue = 0;
    saveGame();
  }
}
export const clockPaused = () => !!(U.overlay || U.picker || U.page !== "game");
function clockTick(t) {
  const G = U.G, last = G._ckT;
  G._ckT = t;
  if (!G.clock || G.over || last == null || clockPaused())
    return;
  G.clock[G.turn] -= Math.min(0.25, Math.max(0, t - last));
}
function noFit(t) {
  const G = U.G;
  if (G.net || G._fitFor === G.turns || G.botAnim || G.pending.length || !U.BOT?.allMoves || !ready() || U.page !== "game")
    return;
  if (G._fitAt == null || G._fitTurn !== G.turns) {
    G._fitAt = t + 0.6;
    G._fitTurn = G.turns;
    return;
  }
  if (t < G._fitAt)
    return;
  G._fitFor = G.turns;
  let n = 1;
  try {
    n = U.BOT.allMoves(G.board, cur().rack.slice(), LIST).length;
  } catch {
    n = 1;
  }
  if (!n) {
    G.noFit = G.turns;
    say(G.bag.length >= 7 ? "No word fits this rack. Swap or pass." : "No word fits this rack. Pass this turn.");
  }
}
export function recallAll() {
  for (const p of U.G.pending)
    cur().rack.push(p.blank ? "?" : p.l);
  U.G.pending = [];
  U.G.preview = null;
}
export function previewNow() {
  U.G.preview = U.G.pending.length && ready() ? judge(U.G.board, U.G.pending, isWord) : null;
}
export function line(kind) {
  if (U.TXT?.purlLine)
    return U.TXT.purlLine({ wait: "waiting", win: "won", lose: "lost", bad: "exchange", good: "good", start: "start" }[kind] || kind);
  return { good: "A neat little stitch.", bad: "Oh, I dropped one.", wait: "Hmm, let me count my rows…", win: "Cast off! That's my game.", lose: "You've unravelled me. Well played." }[kind] || "";
}
export function commit(res, placed, who) {
  for (const p of placed)
    U.G.board[p.i] = { l: p.l, blank: !!p.blank };
  who.score += res.total;
  who.tiles += placed.length;
  for (const w of res.words)
    who.words.push({ word: w.word, score: w.score });
  if (res.bingo)
    who.bingos++;
  U.G.last = { cells: res.words.flatMap((w) => w.cells), placed: placed.map((p) => p.i), at: U.T, by: U.G.turn, total: res.total, word: res.words[0].word, bingo: res.bingo };
  U.G.lastMove = { who: U.G.turn, tiles: placed.map((p) => p.i) };
  record("play", U.G.turn, {
    log: res.words.map((w) => w.word).join(" · "),
    coord: coordOf(placed),
    word: res.words[0].word,
    display: displayOf(res.words[0], placed),
    score: res.total,
    rack: who.rack.concat(placed.map((p) => p.blank ? "?" : p.l)).join(""),
    tiles: placed.map((p) => ({ i: p.i, l: p.l, blank: !!p.blank })),
    bingo: !!res.bingo
  });
  if (res.bingo) {
    U.G.events ??= [];
    U.G.events.push({ kind: "bingo", at: U.T, who: U.G.turn, word: res.words[0].word, score: res.total, tiles: placed.map((p) => p.i) });
  }
  U.G.scoreless = 0;
  draw(U.G.bag, who.rack);
  if (who.kind === "human" && (U.mode === "pass" || who === U.G.players[0]))
    featsForPlay(res);
  burst(res, placed);
}
export function coordOf(placed) {
  if (!placed.length)
    return "";
  const is = placed.map((p) => p.i), rows = new Set(is.map((i) => Math.floor(i / N)));
  const down = placed.length > 1 ? rows.size > 1 : false;
  let s = Math.min(...is);
  const d = down ? N : 1;
  while (s - d >= 0 && U.G.board[s - d] && (down || Math.floor((s - 1) / N) === Math.floor(s / N)))
    s -= d;
  const col = "ABCDEFGHIJKLMNO"[s % N], row = Math.floor(s / N) + 1;
  return down ? `${col}${row}` : `${row}${col}`;
}
function displayOf(w, placed) {
  const mine = new Set(placed.map((p) => p.i));
  if (!w.cells)
    return w.word;
  let out = "", open = false;
  w.cells.forEach((c, k) => {
    const t = U.G.board[c], ch = t ? t.blank ? t.l.toLowerCase() : t.l : w.word[k];
    if (!mine.has(c) && !open) {
      out += "(";
      open = true;
    }
    if (mine.has(c) && open) {
      out += ")";
      open = false;
    }
    out += ch;
  });
  return out + (open ? ")" : "");
}
export function record(kind, by, o = {}) {
  const G = U.G, who = G.players[by];
  G.moves ??= [];
  G.log ??= [];
  const word = o.word ?? "";
  G.moves.push({
    by,
    who: who.name,
    coord: o.coord ?? "",
    word,
    display: o.display ?? word,
    score: o.score ?? 0,
    total: who.score,
    rack: o.rack ?? who.rack.join(""),
    tiles: o.tiles ?? [],
    bingo: !!o.bingo,
    best: null,
    lost: 0,
    grade: null,
    kind,
    ...o.count != null ? { count: o.count } : {}
  });
  G.log.unshift({ by: who.name, word: o.log ?? word, total: o.score ?? 0, ...o.bingo ? { bingo: true } : {} });
}
export function pushMove(kind, word) {
  record(kind, U.G.turn, { word, count: kind === "swap" ? Number(/\d+/.exec(word)?.[0] ?? 0) : null });
}
export function doSwap(idx) {
  if (!humanTurn() || U.G.bag.length < 7 || !idx?.length)
    return false;
  if (U.G.net) {
    const p = cur();
    recallAll();
    U.G.net.sent = NET.sendSwap(idx.map((k) => p.rack[k]).filter(Boolean));
    S("swap");
    return true;
  }
  recallAll();
  const p = cur(), out = [...idx].sort((a, b) => b - a).map((k) => p.rack.splice(k, 1)[0]).filter(Boolean);
  draw(U.G.bag, p.rack);
  for (const l of out)
    U.G.bag.splice(Math.floor(Math.random() * (U.G.bag.length + 1)), 0, l);
  pushMove("swap", `swapped ${out.length}`);
  S("swap");
  endTurn(false);
  return true;
}
export function burst(res, placed) {
  const id = ++U.fxId;
  U.fx = U.fx.filter((f) => f.kind !== "score");
  U.fx.push({ id, kind: "score", at: U.T, total: res.total, bingo: res.bingo, cells: placed.map((p) => p.i), mine: cur().kind === "human" });
  if (res.bingo)
    S("bingo");
  else
    S("score", res.total);
}
const enc = (o) => new TextEncoder().encode(JSON.stringify(o));
export function saveGame() {
  const G = U.G;
  if (!G || G.over || G.net)
    return;
  const pending = cur().kind === "human" ? G.pending.map((p) => ({ i: p.i, l: p.l, blank: !!p.blank })) : [];
  const keep = { board: G.board, bag: G.bag, players: G.players, turn: G.turn, scoreless: G.scoreless, hints: G.hints, radars: G.radars, review: G.review, log: G.log, moves: G.moves || [], lastMove: G.lastMove || null, clock: G.clock || null, turns: G.turns, botLine: G.botLine, pending, practice: !!G.practice };
  const d = { v: 1, mode: U.mode, level: U.level, at: Date.now(), G: keep };
  U._savedData = JSON.parse(JSON.stringify(d));
  try {
    storage.write("lexidome/game", enc(d));
  } catch {}
  U.saved = { mode: U.mode, level: U.level, you: G.players[0].score, them: G.players[1].score, turns: G.turns, at: d.at };
}
export function clearSaved() {
  U.saved = null;
  U._savedData = null;
  try {
    storage.write("lexidome/game", enc({ v: 1, none: true }));
  } catch {}
}
export function deleteSaved() {
  clearSaved();
}
storage.read("lexidome/game").then((b) => {
  try {
    if (!b || !b.length)
      return;
    const d = JSON.parse(new TextDecoder().decode(b));
    if (!d?.G || d.none)
      return;
    U._savedData = d;
    U.saved = { mode: d.mode, level: d.level, you: d.G.players[0].score, them: d.G.players[1].score, turns: d.G.turns, at: d.at ?? 0 };
  } catch {}
}).catch(() => {});
export function resumeGame() {
  const d = U._savedData;
  if (!d)
    return;
  newGame(d.mode, d.level);
  Object.assign(U.G, JSON.parse(JSON.stringify(d.G)), { pending: [], preview: null, over: false, radarSet: null, def: null, arrow: null, typed: [], _undo: null });
  U.G.practice = !!d.G.practice;
  U.G.passWarn = 6 - U.G.scoreless <= 2 ? 6 - U.G.scoreless : 0;
  if (cur().kind === "human") {
    for (const p of d.G.pending || [])
      if (p && p.i >= 0 && p.i < 225 && !U.G.board[p.i] && !U.G.pending.some((q) => q.i === p.i))
        U.G.pending.push({ i: p.i, l: p.l, blank: !!p.blank });
    previewNow();
    U.G._snap = snapshot();
  }
  U._saveSig = null;
  U._saveDue = 0;
  if (cur().kind === "bot") {
    U.G.botAt = U.T + (fast() ? 0.3 : 1.2);
    U.G.botLine = line("wait");
  }
}
export function dailyDone() {
  return !!(U.daily?.done && U.daily.date === today());
}
storage.read("lexidome/daily").then((b) => {
  try {
    if (b && b.length) {
      const d = JSON.parse(new TextDecoder().decode(b));
      if (d && d.date) {
        if (dayNum(today()) - dayNum(d.date) > 1)
          d.streak = 0;
        U.daily = d;
      }
    }
  } catch {}
}).catch(() => {});
const dayNum = (d) => Math.round(Date.UTC(Math.floor(d / 1e4), Math.floor(d / 100) % 100 - 1, d % 100) / 86400000);
function saveDaily(score, them, result) {
  const prev = U.daily, gap = prev?.date ? dayNum(today()) - dayNum(prev.date) : 99;
  const streak = gap === 0 ? Math.max(1, prev.streak ?? 1) : gap === 1 ? (prev.streak ?? 1) + 1 : 1;
  U.daily = { date: today(), score, them, result, done: true, streak, bestStreak: Math.max(streak, prev?.bestStreak ?? 0) };
  try {
    storage.write("lexidome/daily", enc(U.daily));
  } catch {}
  try {
    if (U.daily.streak >= 3)
      award("daily-streak-3");
  } catch {}
}
const fast = () => !!(U.prefs?.fastPurl ?? false);
export function endTurn(scored) {
  if (!scored)
    U.G.scoreless++;
  U.G.turns++;
  const who = cur();
  sortRack(who);
  if (who.rack.length === 0 && U.G.bag.length === 0 || U.G.scoreless >= 6)
    return finish(who.rack.length === 0 ? U.G.turn : -1);
  const left = 6 - U.G.scoreless;
  if (!scored && left <= 2) {
    if (U.G.passWarn !== left)
      say(left === 1 ? "One more scoreless turn ends the game" : "Two more scoreless turns end the game", true);
    U.G.passWarn = left;
  } else if (scored)
    U.G.passWarn = 0;
  U.G.turn = 1 - U.G.turn;
  U.G.sel = -1;
  U.G.pending = [];
  U.G.preview = null;
  U.G.hintStage = 0;
  U.G.hintWhere = null;
  if (cur().kind === "bot") {
    U.G.botAt = U.T + (fast() ? 0.4 : 2.6);
    U.G.botLine = line("wait");
    S("botthink");
  } else if (U.mode === "pass") {
    go("handoff");
  } else
    S("turn");
  if (cur().kind === "human") {
    turnStart();
    saveGame();
    U._saveSig = null;
    U._saveDue = 0;
  }
}
export function finish(outIdx, resigner = -1) {
  if (U.G?.net) {
    if (!U.G.over && resigner >= 0) {
      NET.send(4);
      say("Resigning…");
    }
    return;
  }
  U.G.over = true;
  clearSaved();
  U.G._undo = U.G._snap = null;
  U.G.passWarn = 0;
  const rackSum = (p) => p.rack.reduce((s, l) => s + VALUES[l], 0);
  const sums = U.G.players.map(rackSum);
  if (resigner < 0)
    U.G.players.forEach((p, k) => {
      p.score -= sums[k];
      p.final = sums[k];
    });
  if (U.G.clock)
    U.G.clockPen = U.G.players.map((p, k) => {
      const over = -(U.G.clock[k] ?? 0), pen = over > 0 ? 10 * Math.ceil(over / 60) : 0;
      p.score -= pen;
      return pen;
    });
  if (outIdx >= 0)
    U.G.players[outIdx].score += sums[1 - outIdx];
  if (resigner < 0)
    U.G.endMath = U.G.players.map((p, k) => ({ name: p.name, left: p.rack.slice(), pts: k === outIdx ? sums[1 - k] : -sums[k] }));
  const [a, b] = U.G.players;
  U.G.result = a.score > b.score ? 0 : b.score > a.score ? 1 : -1;
  if (resigner >= 0) {
    U.G.result = 1 - resigner;
    U.G.resigned = resigner;
    record("resign", resigner, { word: "resigned" });
  }
  if (U.mode === "daily" && !U.G.practice)
    saveDaily(a.score, b.score, U.G.result);
  const you = U.G.players[0];
  U.stats.games++;
  if (U.mode !== "pass" && U.G.result === 0)
    U.stats.wins++;
  U.stats.high = Math.max(U.stats.high, you.score);
  U.stats.bingos += you.bingos;
  for (const w of you.words)
    if (w.score > U.stats.bestWordScore) {
      U.stats.bestWordScore = w.score;
      U.stats.bestWord = w.word;
    }
  const mine = (U.G.moves || []).filter((m) => m.by === 0 && m.kind === "play");
  const top = mine.reduce((b, m) => m.score > (b?.score ?? -1) ? m : b, null);
  U.stats.history = [
    {
      at: new Date().toISOString(),
      mode: U.mode,
      level: U.mode === "pass" ? null : U.level,
      you: a.score,
      them: b.score,
      won: U.G.result === 0,
      best: top ? { word: top.word, score: top.score } : null,
      bingos: you.bingos,
      ...U.G.practice ? { practice: true } : {}
    },
    ...Array.isArray(U.stats.history) ? U.stats.history : []
  ].slice(0, 20);
  if (U.mode !== "pass" && U.level) {
    U.stats.byLevel = { ...U.stats.byLevel || {} };
    const e = U.stats.byLevel[U.level] || { games: 0, wins: 0 };
    U.stats.byLevel[U.level] = { games: e.games + 1, wins: e.wins + (U.G.result === 0 ? 1 : 0) };
  }
  saveStats();
  try {
    if (U.mode !== "pass") {
      post("high", Math.max(0, you.score));
      if (you.score >= 300)
        award("score-300");
      if (U.G.result === 0 && U.mode === "solo" && U.level === "hard")
        award("beat-purl-hard");
    }
  } catch {}
  U.G.endAt = U.T;
  if (U.mode !== "pass")
    U.G.botLine = U.G.resigned === 0 ? ["Laying down your needles already? Next time, then.", "A resign! I'll keep the scarf warm for the rematch.", "Unpicked before the last row. Come back soon."][Math.floor(Math.random() * 3)] : line(U.G.result === 0 ? "lose" : "win");
  S(U.mode === "pass" || U.G.result === 0 ? "win" : "lose");
  go("results");
  try {
    if (U.G.result === 0 && U.mode !== "pass")
      globalThis.page?.moment?.(`Beat Purl ${a.score} to ${b.score} in I-Scrabble`, 8, 4);
  } catch {}
}
export function botMove() {
  const bot = cur();
  if (!U.BOT || !ready()) {
    U.G.botAt = U.T + 0.5;
    tryLoad();
    return;
  }
  let mv = null;
  try {
    mv = U.BOT.bestMove(U.G.board, bot.rack.slice(), { level: U.level, isWord, words: LIST });
  } catch (e) {
    mv = null;
  }
  if (mv && mv.placed?.length) {
    const res = judge(U.G.board, mv.placed, isWord);
    if (res.ok) {
      for (const p of mv.placed) {
        const k = bot.rack.indexOf(p.blank ? "?" : p.l);
        if (k >= 0)
          bot.rack.splice(k, 1);
      }
      commit(res, mv.placed, bot);
      U.G.botAnim = { at: U.T, tiles: mv.placed.map((p) => p.i), gap: fast() ? 0.06 : 0.12 };
      U.G.botLine = line(res.bingo || res.total >= 30 ? "good" : bot.score >= U.G.players[0].score ? "winning" : "losing");
      U.G.def = { word: res.words[0].word, text: "", at: U.T, purl: true };
      if (U.DEF?.define)
        U.DEF.define(res.words[0].word).then((d) => {
          if (U.G?.def && U.G.def.word === res.words[0].word)
            U.G.def.text = d || "no meaning came back";
        }).catch(() => {});
      S("botplay");
      return endTurn(true);
    }
  }
  if (U.G.bag.length >= 7) {
    const out = U.BOT.exchangePick ? U.BOT.exchangePick(bot.rack.slice()) : bot.rack.slice(0, 3);
    for (const l of out) {
      const k = bot.rack.indexOf(l);
      if (k >= 0) {
        bot.rack.splice(k, 1);
        U.G.bag.unshift(l);
      }
    }
    draw(U.G.bag, bot.rack);
    pushMove("swap", `swapped ${out.length}`);
    U.G.botLine = line("bad");
  } else {
    pushMove("pass", "passed");
    U.G.botLine = line("bad");
  }
  S("swap");
  endTurn(false);
}
export const pendAt = (i) => U.G.pending.find((q) => q.i === i);
export const freeCell = (i) => i >= 0 && !U.G.board[i] && !pendAt(i);
export function centerZoom(i) {
  U.G.pan = { x: clamp(i % N - 4, 0, 6), y: clamp(Math.floor(i / N) - 4, 0, 6) };
}
export function viewerOf() {
  return U.mode === "pass" ? cur() : U.G.players[0];
}
export function unseenCounts(viewer) {
  const c = { ...COUNTS };
  const take = (l) => {
    if (c[l] > 0)
      c[l]--;
  };
  for (const t of U.G.board)
    if (t)
      take(t.blank ? "?" : t.l);
  for (const l of viewer.rack)
    take(l);
  if (cur() === viewer)
    for (const p of U.G.pending)
      take(p.blank ? "?" : p.l);
  let v = 0, k = 0;
  for (const l in c) {
    if (l === "?")
      continue;
    if ("AEIOU".includes(l))
      v += c[l];
    else
      k += c[l];
  }
  return { v, k, b: c["?"] || 0 };
}
export function wordAt(i) {
  const run = (d) => {
    let s = i;
    const ok = (j, from) => j >= 0 && j < 225 && U.G.board[j] && (d === 1 ? Math.floor(j / N) === Math.floor(from / N) : true);
    while (ok(s - d, s))
      s -= d;
    let w = "", j = s;
    while (ok(j, j === s ? s : j - d)) {
      w += U.G.board[j].l;
      j += d;
    }
    return w;
  };
  const h = run(1);
  if (h.length >= 2)
    return h;
  const v = run(N);
  return v.length >= 2 ? v : h;
}
export function defineWord(word) {
  if (!word)
    return;
  U.G.def = { word, text: "", at: U.T };
  S("tap");
  if (U.DEF?.define)
    U.DEF.define(word).then((d) => {
      if (U.G?.def && U.G.def.word === word)
        U.G.def.text = d || "no meaning came back";
    }).catch(() => {});
  else
    U.G.def.text = "the dictionary is still opening";
}
export function playWord() {
  if (!humanTurn())
    return;
  if (!U.G.pending.length)
    return say("Lay tiles on the board first", true);
  if (!ready()) {
    U.G.queued = true;
    return;
  }
  const res = judge(U.G.board, U.G.pending, isWord);
  if (!res.ok) {
    U.G.invalidAt = U.T;
    U.G.preview = res;
    say(res.reason, true);
    S("invalid");
    return;
  }
  if (U.G.net) {
    U.G.net.sent = NET.sendPlay(U.G.pending);
    U.G.arrow = null;
    U.G.typed = [];
    S("play");
    return;
  }
  const who = cur(), before = U.G.board.slice(), rackBefore = who.rack.concat(U.G.pending.map((p) => p.blank ? "?" : p.l));
  const placed = U.G.pending;
  U.G.pending = [];
  U.G.preview = null;
  U.G.arrow = null;
  U.G.typed = [];
  commit(res, placed, who);
  S("play");
  if (res.bingo)
    say(`BINGO! ${res.words[0].word} +${res.total}`);
  let best = null;
  if (U.BOT?.analyze) {
    try {
      best = U.BOT.analyze(before, rackBefore, { isWord, words: LIST, n: 1 })[0] || null;
    } catch {}
  }
  if (best || U.BOT?.analyze) {
    const q = best && best.score > 0 ? res.total / best.score : 1;
    const n = q >= 0.98 ? 5 : q >= 0.8 ? 4 : q >= 0.6 ? 3 : q >= 0.4 ? 2 : 1;
    const title = n === 5 ? "Best play!" : n === 4 ? "Great play" : n === 3 ? "Good play" : n === 2 ? "Fair play" : "Room to grow";
    const ln = pick(U.TXT?.STAR_LINES?.[n]) || (best && n < 5 ? `Best was ${best.word} for ${best.score}.` : "");
    U.G.rate = { n, at: U.T, title, line: n < 5 && best ? `${ln}${ln.includes(best.word) ? "" : `  Best: ${best.word} ${best.score}`}` : ln };
    const mv = U.G.moves?.[U.G.moves.length - 1];
    if (mv) {
      mv.best = best ? { word: best.word, score: best.score, coord: best.coord ?? "", tiles: best.placed ?? best.tiles ?? null } : null;
      mv.lost = best ? Math.max(0, best.score - res.total) : 0;
      mv.grade = mv.lost === 0 ? "Best" : mv.lost <= 5 || q >= 0.9 ? "Good" : mv.lost <= 15 ? "Slip" : "Miss";
    }
    U.G.review.push({ by: U.G.turn, word: res.words[0].word, score: res.total, n, best: best ? { word: best.word, score: best.score } : null });
    S("star", n);
  }
  endTurn(true);
}
export function doRadar() {
  if (!U.BOT?.radar || U.G.radars <= 0 || !ready())
    return;
  recallAll();
  try {
    U.G.radarSet = U.BOT.radar(U.G.board, cur().rack.slice(), isWord, LIST);
  } catch {
    U.G.radarSet = new Set;
  }
  U.G.radarAt = U.T;
  U.G.radars--;
  S("radar");
  say(pick(U.TXT?.RADAR_LINES) || (U.G.radarSet.size ? "Highlighted squares take a word." : "No word fits. Try a swap."));
}
export function armed(what) {
  return U.G.confirm?.what === what && U.T - U.G.confirm.at < 3;
}
export function askPass() {
  if (!(U.prefs?.confirmPass ?? true) || armed("pass")) {
    U.G.confirm = null;
    S("confirm");
    doPass();
  } else {
    U.G.confirm = { what: "pass", at: U.T };
    say("Tap Pass again to pass your turn");
    S("tap");
  }
}
export function shuffle() {
  const rk = cur().rack;
  for (let i = rk.length - 1;i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rk[i], rk[j]] = [rk[j], rk[i]];
  }
  U.G.sel = -1;
  S("shuffle");
}
export function doHint() {
  const extra = U.mode !== "online" && !U.G.net ? K_extraHints() : 0;
  if (U.G.hints <= 0 && extra <= 0) {
    if (U.mode !== "online" && !U.G.net) {
      U.shopFrom = "game";
      U.overlay = null;
      go("shop");
    }
    return;
  }
  if (!U.BOT?.hint && !U.BOT?.bestMove || !ready()) {
    say("Purl is still threading the needle… try again in a moment");
    tryLoad();
    return;
  }
  recallAll();
  let mv = null;
  try {
    mv = U.BOT.hint ? U.BOT.hint(U.G.board, cur().rack.slice(), isWord, LIST) : U.BOT.bestMove(U.G.board, cur().rack.slice(), { level: "hard", isWord, words: LIST });
  } catch {}
  if (!mv?.placed?.length) {
    say("No word fits. Try a swap.");
    return;
  }
  if ((U.G.hintStage | 0) === 0) {
    const ps = mv.placed.map((p) => p.i).sort((a, b) => a - b);
    const across = ps.length > 1 ? Math.floor(ps[0] / N) === Math.floor(ps[ps.length - 1] / N) : !(U.G.board[ps[0] - N] || U.G.board[ps[0] + N]);
    U.G.hintWhere = { i: ps[0], dir: across ? "across" : "down" };
    U.G.hintStage = 1;
    S("hint");
    return;
  }
  U.G.hintStage = 2;
  U.G.hintWhere = null;
  if (U.G.hints > 0)
    U.G.hints--;
  else
    K_spendExtraHint();
  for (const p of mv.placed) {
    const k = cur().rack.indexOf(p.blank ? "?" : p.l);
    if (k >= 0)
      cur().rack.splice(k, 1);
    U.G.pending.push({ i: p.i, l: p.l, blank: !!p.blank });
  }
  previewNow();
  S("valid");
}
export function doPass() {
  if (U.G.net) {
    recallAll();
    U.G.net.sent = NET.send(2);
    S("swap");
    return;
  }
  recallAll();
  pushMove("pass", "passed");
  S("swap");
  endTurn(false);
}
