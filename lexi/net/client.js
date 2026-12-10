import { U, S, go, say, saveStats } from "../ui/core.js";
import { VALUES, N } from "../rules.js";
import { award, post } from "../feats.js";
export const TURN = 120;
const L = (c) => c & 31 ? String.fromCharCode(64 + (c & 31)) : "";
const toCode = (l, blank) => l === "?" ? 27 : l.charCodeAt(0) - 64 + (blank ? 32 : 0);
const rackL = (c) => c === 27 ? "?" : L(c);
export function mySeat() {
  for (const s of having("lexi/net/seat"))
    if (s.player === me)
      return s;
  return null;
}
export const rating = () => Math.round(mySeat()?.["lexi/net/seat"].rating ?? 1200);
export const online = () => [...having("lexi/net/seat")].filter((s) => s.player).length;
export const searching = () => [...having("lexi/net/seat")].filter((s) => s.player && s["lexi/net/seat"].want).length;
export function queue(on) {
  for (const s of having("lexi/net/seat"))
    if (s.player === me) {
      const S2 = s["lexi/net/seat"];
      S2.want = !!on;
      if (on)
        S2.since = time.now;
    }
  if (on) {
    U.queueAt = U.T;
    U._qMatch = null;
  }
}
export function send(kind, cells = [], letters = []) {
  let n = 0;
  for (const s of having("lexi/net/seat"))
    if (s.player === me) {
      const S2 = s["lexi/net/seat"];
      const I = new Array(7).fill(-1), Lt = new Array(7).fill(0);
      cells.slice(0, 7).forEach((v, k) => I[k] = v);
      letters.slice(0, 7).forEach((v, k) => Lt[k] = v);
      S2.subI = I;
      S2.subL = Lt;
      S2.subC = Math.max(cells.length, letters.length);
      S2.subK = kind;
      S2.subN = S2.subN + 1;
      n = S2.subN;
    }
  return n;
}
export function sendPlay(pending) {
  return send(1, pending.map((p) => p.i), pending.map((p) => toCode(p.l, p.blank)));
}
export function sendSwap(letters) {
  return send(3, [], letters.map((l) => toCode(l, false)));
}
function myMatch(liveOnly) {
  let best = null;
  for (const m of having("lexi/net/match")) {
    const M = m["lexi/net/match"];
    if (M.p0 !== me && M.p1 !== me)
      continue;
    if (liveOnly && M.over)
      continue;
    if (!best || M.startAt > best["lexi/net/match"].startAt)
      best = m;
  }
  return best;
}
function myRack(m) {
  for (const r of having("lexi/net/rack")) {
    const R = r["lexi/net/rack"];
    if (r.player === me && R.mid === m["lexi/net/match"].id)
      return R;
  }
  return null;
}
let inited = false;
export function sync() {
  const seat = mySeat();
  if (seat && !inited) {
    inited = true;
    if (U.page !== "queue")
      queue(false);
  }
  if (!seat)
    return;
  const live = myMatch(true);
  if (live && (!U.G?.net || U.G.net.m !== live) && !U.netSeen?.has(live)) {
    if (U.page === "queue")
      return startOnline(live);
    if (!U._qMatch || U._qMatch.m !== live) {
      U._qMatch = { m: live, at: U.T };
      S("turn");
      const M = live["lexi/net/match"], o = M.p0 === me ? M.p1 : M.p0;
      say(`Match found vs ${o?.name || "a player"} · starting in 5`);
    }
    if (U.T - U._qMatch.at > 5)
      return startOnline(live);
  }
  if (U.mode === "online" && U.G?.net)
    update();
}
export function startOnline(m) {
  U.netSeen ??= new Set;
  U.netSeen.add(m);
  queue(false);
  U.mode = "online";
  U._qMatch = null;
  const M = m["lexi/net/match"], side = M.p0 === me ? 0 : 1, opp = side ? M.p0 : M.p1;
  const you = { name: me?.name || "You", kind: "human", rack: [], score: 0, words: [], tiles: 0, bingos: 0 };
  const them = { name: opp?.name || "Opponent", kind: "remote", rack: [], score: 0, words: [], tiles: 0, bingos: 0 };
  U.G = {
    board: new Array(225).fill(null),
    bag: [],
    players: [you, them],
    turn: 0,
    pending: [],
    sel: -1,
    scoreless: 0,
    over: false,
    hints: 0,
    radars: 0,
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
    touch: 112,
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
    practice: false,
    clock: [TURN, TURN],
    _ckT: null,
    _fitFor: -1,
    events: [],
    net: { m, side, mv: 0, sent: 0, rej: Array.from(M.rejN)[side] | 0, turn: -1, r: side ? M.r1 : M.r0, oppR: side ? M.r0 : M.r1 }
  };
  U.overlay = null;
  U.picker = null;
  U.toast = null;
  U.fx = [];
  U.drag = null;
  go("game");
  update();
  S("firstDraw");
  say(U.G.turn === 0 ? `Matched with ${them.name} · you start` : `Matched with ${them.name} · they start`);
}
const REJ = { 1: "Those tiles aren't on your rack", 2: "Not a valid play", 3: "Swap needs 7 tiles in the bag" };
function update() {
  const G = U.G, net = G.net, m = net.m;
  const M = m?.["lexi/net/match"];
  if (!M) {
    if (!G.over) {
      say("The match closed");
      G.over = true;
      U.G = null;
      go("title");
    }
    return;
  }
  if (G.over)
    return;
  const side = net.side, loc = (k) => k === side ? 0 : 1;
  const [you, them] = G.players;
  const b = M.board;
  for (let i = 0;i < 225; i++) {
    const c = b[i];
    const t = c ? { l: L(c), blank: c > 32 } : null;
    const was = G.board[i];
    if (!!t !== !!was || t && (t.l !== was.l || t.blank !== was.blank))
      G.board[i] = t;
  }
  if (net.sent && M.applied[side] >= net.sent) {
    if ((M.rejN[side] | 0) > net.rej) {
      net.rej = M.rejN[side] | 0;
      say(REJ[M.reject[side]] || "That move was refused", true);
      S("invalid");
    } else
      G.pending = [];
    net.sent = 0;
  }
  G.pending = G.pending.filter((p) => !G.board[p.i]);
  const R = myRack(m);
  if (R) {
    const want = Array.from(R.tiles).slice(0, R.n).map(rackL);
    for (const p of G.pending) {
      const k = want.indexOf(p.blank ? "?" : p.l);
      if (k >= 0)
        want.splice(k, 1);
    }
    const left = want.slice(), out = [];
    for (const l of you.rack) {
      const k = left.indexOf(l);
      if (k >= 0) {
        out.push(l);
        left.splice(k, 1);
      }
    }
    out.push(...left);
    if (out.join("") !== you.rack.join(""))
      you.rack = out;
  }
  them.rack = new Array(M.rackN[1 - side] | 0).fill("?");
  G.bag = new Array(M.bagN | 0).fill("?");
  const lead0 = you.score - them.score;
  you.score = M.score[side];
  them.score = M.score[1 - side];
  G.scoreless = M.scoreless;
  G.turns = M.turns;
  for (let j = net.mv;j < M.mvN; j++)
    arrive(G, M, j, loc);
  if (M.mvN > net.mv && lead0 !== 0 && Math.sign(you.score - them.score) !== Math.sign(lead0) && you.score !== them.score)
    G.events.push({ kind: "lead", at: U.T, who: you.score > them.score ? 0 : 1 });
  net.mv = M.mvN;
  const t = loc(M.turn);
  if (t !== net.turn) {
    net.turn = t;
    G.turn = t;
    G.sel = -1;
    G.hintStage = 0;
    G.hintWhere = null;
    if (t === 0 && !M.over) {
      S("turn");
      if (G.turns > 0)
        say("Your turn");
    }
  }
  const left = Math.max(0, TURN - (time.now - M.turnAt));
  G.clock = t === 0 ? [left, TURN] : [TURN, left];
  if (t === 0 && left < 20 && !net.warned) {
    net.warned = true;
    say("20 seconds left this turn", true);
  }
  if (left >= 20)
    net.warned = false;
  if (M.over && !G.over)
    finishOnline(M, loc);
}
function arrive(G, M, j, loc) {
  const by = loc(M.mvBy[j]), kind = M.mvK[j], who = G.players[by];
  const kinds = { 1: "play", 2: "pass", 3: "swap", 4: "resign", 6: "pass" };
  if (kind !== 1) {
    const word = kind === 3 ? `swapped ${M.mvC[j]}` : kind === 6 ? "out of time" : "passed";
    G.moves.push({ by, who: who.name, coord: "", word, display: word, score: 0, total: who.score, rack: "", tiles: [], bingo: false, best: null, lost: 0, grade: null, kind: kinds[kind] || "pass", ...kind === 3 ? { count: M.mvC[j] } : {} });
    G.log.unshift({ by: who.name, word, total: 0 });
    if (by === 1) {
      S("swap");
      say(`${who.name} ${kind === 3 ? `swapped ${M.mvC[j]} tiles` : kind === 6 ? "ran out of time" : "passed"}`);
    }
    return;
  }
  const a = M.mvA[j], z = M.mvB[j], d = Math.floor(a / N) === Math.floor(z / N) ? 1 : N;
  const cells = [];
  for (let i = a;i <= z; i += d)
    cells.push(i);
  const word = cells.map((i) => G.board[i]?.l || "").join("");
  const isLast = j === M.mvN - 1;
  const placed = isLast ? Array.from(M.last).slice(0, M.lastN) : [];
  const mine = new Set(placed);
  let disp = "", open = false;
  cells.forEach((i) => {
    const t = G.board[i];
    const ch = t ? t.blank ? t.l.toLowerCase() : t.l : "";
    if (isLast && !mine.has(i) && !open) {
      disp += "(";
      open = true;
    }
    if (isLast && mine.has(i) && open) {
      disp += ")";
      open = false;
    }
    disp += ch;
  });
  if (open)
    disp += ")";
  const col = "ABCDEFGHIJKLMNO"[a % N], row = Math.floor(a / N) + 1;
  const coord = d === N ? `${col}${row}` : `${row}${col}`;
  const score = M.mvScore[j], bingo = !!M.mvBingo[j];
  who.words.push({ word, score });
  who.tiles += M.mvC[j];
  if (bingo)
    who.bingos++;
  G.moves.push({ by, who: who.name, coord, word, display: disp || word, score, total: G.players[by].score, rack: "", tiles: placed.map((i) => ({ i, l: G.board[i]?.l, blank: !!G.board[i]?.blank })), bingo, best: null, lost: 0, grade: null, kind: "play" });
  G.log.unshift({ by: who.name, word, total: score, ...bingo ? { bingo: true } : {} });
  if (isLast) {
    G.lastMove = { who: by, tiles: placed };
    G.last = { cells, placed, at: U.T, by, total: score, word, bingo };
    U.fx = U.fx.filter((f) => f.kind !== "score");
    U.fx.push({ id: ++U.fxId, kind: "score", at: U.T, total: score, bingo, cells: placed, mine: by === 0 });
    if (by === 1) {
      G.botAnim = { at: U.T, tiles: placed, gap: 0.12 };
      S("botplay");
    } else {
      S(bingo ? "bingo" : "score", score);
      try {
        award("first-word");
        if (bingo)
          award("first-bingo");
        if (score >= 50)
          award("big-play");
        if (word.includes("Q"))
          award("qu-play");
        if (word.length >= 8)
          award("long-word");
      } catch {}
    }
    if (bingo) {
      G.events.push({ kind: "bingo", at: U.T, who: by, word, score, tiles: placed });
      say(`Bingo! ${word} +${score}`);
    }
  }
}
function finishOnline(M, loc) {
  const G = U.G, net = G.net, side = net.side;
  G.over = true;
  G.endAt = U.T;
  G.passWarn = 0;
  G.result = M.result === -1 ? -1 : loc(M.result);
  const left = Array.from(M.left);
  G.players.forEach((p, k) => {
    const s = k === 0 ? side : 1 - side;
    p.rack = left.slice(s * 7, s * 7 + 7).filter((c) => c).map(rackL);
  });
  if (M.how === 0)
    G.endMath = G.players.map((p, k) => ({ name: p.name, left: p.rack.slice(), pts: M.endPts[k === 0 ? side : 1 - side] }));
  else {
    G.resigned = 1 - G.result;
    G.left = M.how === 2;
  }
  if (M.how === 1 && G.resigned >= 0)
    G.moves.push({ by: G.resigned, who: G.players[G.resigned].name, coord: "", word: "resigned", display: "resigned", score: 0, total: G.players[G.resigned].score, rack: "", tiles: [], bingo: false, best: null, lost: 0, grade: null, kind: "resign" });
  const nr = M.newR[side];
  net.newR = nr;
  for (const s of having("lexi/net/seat"))
    if (s.player === me) {
      const S2 = s["lexi/net/seat"];
      S2.rating = nr;
      S2.games = S2.games + 1;
      if (G.result === 0)
        S2.wins = S2.wins + 1;
      S2.best = Math.max(S2.best, Math.max(0, G.players[0].score));
    }
  const you = G.players[0], them = G.players[1];
  U.stats.games++;
  if (G.result === 0)
    U.stats.wins++;
  U.stats.high = Math.max(U.stats.high, you.score);
  U.stats.bingos += you.bingos;
  for (const w of you.words)
    if (w.score > U.stats.bestWordScore) {
      U.stats.bestWordScore = w.score;
      U.stats.bestWord = w.word;
    }
  const mine = G.moves.filter((m) => m.by === 0 && m.kind === "play");
  const top = mine.reduce((b, m) => m.score > (b?.score ?? -1) ? m : b, null);
  U.stats.history = [
    { at: new Date().toISOString(), mode: "online", level: null, them: them.score, you: you.score, opp: them.name, won: G.result === 0, best: top ? { word: top.word, score: top.score } : null, bingos: you.bingos },
    ...Array.isArray(U.stats.history) ? U.stats.history : []
  ].slice(0, 20);
  U.stats.online = { games: (U.stats.online?.games || 0) + 1, wins: (U.stats.online?.wins || 0) + (G.result === 0 ? 1 : 0), rating: Math.round(nr) };
  try {
    saveStats();
  } catch {}
  try {
    post("rating", Math.round(nr));
    post("high", Math.max(0, you.score));
    if (you.score >= 300)
      award("score-300");
    if (G.result === 0) {
      award("online-first-win");
      if ((U.stats.online?.wins || 0) >= 5)
        award("online-5-wins");
    }
  } catch {}
  if (G.left)
    say(`${them.name} left the match`);
  S(G.result === 0 ? "win" : "lose");
  go("results");
  try {
    if (G.result === 0)
      page.moment(`Beat ${them.name} ${you.score} to ${them.score} online in I-Scrabble`, 8, 4);
  } catch {}
}
