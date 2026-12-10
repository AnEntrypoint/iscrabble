import { judge, VALUES, COUNTS } from "../rules.js";
import { load, ready, isWord } from "../dict.js";
export const TURN = 120;
export const GONE = 45;
const KEEP = 600;
const BAND0 = 100, BAND_PER_S = 20;
const L = (c) => c & 31 ? String.fromCharCode(64 + (c & 31)) : "";
const code = (l, blank) => l === "?" ? 27 : l.charCodeAt(0) - 64 + (blank ? 32 : 0);
const randInt = (n) => {
  const a = new Uint32Array(1);
  try {
    crypto.getRandomValues(a);
    return a[0] % n;
  } catch {
    return Math.floor(Math.random() * n);
  }
};
function freshBag() {
  const bag = [];
  for (const k in COUNTS)
    for (let n = 0;n < COUNTS[k]; n++)
      bag.push(k === "?" ? 27 : k.charCodeAt(0) - 64);
  for (let i = bag.length - 1;i > 0; i--) {
    const j = randInt(i + 1);
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}
const rackOf = (r) => Array.from(r.tiles).slice(0, r.n);
function setRack(r, arr) {
  const t = new Array(7).fill(0);
  arr.slice(0, 7).forEach((v, k) => t[k] = v);
  r.tiles = t;
  r.n = Math.min(7, arr.length);
}
function bagOf(b) {
  return Array.from(b.tiles).slice(0, b.n);
}
function setBag(b, arr) {
  const t = new Array(100).fill(0);
  arr.forEach((v, k) => t[k] = v);
  b.tiles = t;
  b.n = arr.length;
}
function elo(ra, rb, sa) {
  const ea = 1 / (1 + Math.pow(10, (rb - ra) / 400));
  return ra + 32 * (sa - ea);
}
export function step(dt) {
  load();
  const now = time.now;
  const seats = [...having("lexi/net/seat")];
  const matches = [...having("lexi/net/match")];
  const racks = [...having("lexi/net/rack")], bags = [...having("lexi/net/bag")];
  const seatOf = (p) => seats.find((s) => s.player === p);
  const live = matches.filter((m) => !m["lexi/net/match"].over);
  const busy = (p) => live.some((m) => m["lexi/net/match"].p0 === p || m["lexi/net/match"].p1 === p);
  const queue = seats.filter((s) => s["lexi/net/seat"].want && s.player && !busy(s.player)).sort((a, b) => a["lexi/net/seat"].since - b["lexi/net/seat"].since);
  const taken = new Set;
  const band = (s) => BAND0 + BAND_PER_S * Math.max(0, now - s["lexi/net/seat"].since);
  for (const a of queue) {
    if (taken.has(a))
      continue;
    let best = null, bd = 1e9;
    for (const b of queue) {
      if (b === a || taken.has(b) || b.player === a.player)
        continue;
      const d = Math.abs(a["lexi/net/seat"].rating - b["lexi/net/seat"].rating);
      if (d <= band(a) && d <= band(b) && d < bd) {
        bd = d;
        best = b;
      }
    }
    if (!best)
      continue;
    taken.add(a);
    taken.add(best);
    startMatch(a, best, now);
  }
  for (const m of matches) {
    const M = m["lexi/net/match"];
    const myRacks = racks.filter((r) => r["lexi/net/rack"].mid === M.id);
    const bag = bags.find((b) => b["lexi/net/bag"].mid === M.id);
    if (M.over) {
      if (now - M.overAt > KEEP) {
        for (const r of myRacks)
          destroy(r);
        if (bag)
          destroy(bag);
        destroy(m);
      }
      continue;
    }
    const P = [M.p0, M.p1];
    const R = P.map((p) => myRacks.find((r) => r.player === p)?.["lexi/net/rack"]);
    if (!R[0] || !R[1] || !bag)
      continue;
    const B = bag["lexi/net/bag"];
    let ended = false;
    for (let k = 0;k < 2 && !ended; k++) {
      const s = seatOf(P[k]);
      const g = M.goneAt.slice();
      if (!s) {
        if (!g[k]) {
          g[k] = now;
          M.goneAt = g;
        } else if (now - g[k] > GONE) {
          finish(M, R, 1 - k, 2, k, now);
          ended = true;
        }
      } else if (g[k]) {
        g[k] = 0;
        M.goneAt = g;
      }
    }
    if (ended)
      continue;
    for (let k = 0;k < 2 && !M.over; k++) {
      const s = seatOf(P[k]);
      if (!s)
        continue;
      const S = s["lexi/net/seat"];
      if (S.subN <= M.applied[k])
        continue;
      if (S.subK === 1 && k === M.turn && !ready())
        continue;
      const ap = M.applied.slice();
      ap[k] = S.subN;
      M.applied = ap;
      if (S.subK === 4 || S.subK === 5) {
        finish(M, R, 1 - k, 1, k, now);
        break;
      }
      if (k !== M.turn)
        continue;
      const why = act(M, R[k], B, k, S, now);
      if (why) {
        const rj = M.reject.slice();
        rj[k] = why;
        M.reject = rj;
        const rn = M.rejN.slice();
        rn[k]++;
        M.rejN = rn;
      } else
        endTurn(M, R, B, k, now);
    }
    if (M.over)
      continue;
    if (now - M.turnAt > TURN) {
      record(M, M.turn, 6, 0, -1, -1, 0, false);
      M.scoreless++;
      endTurn(M, R, B, M.turn, now);
    }
  }
  const ids = new Set(matches.map((m) => m["lexi/net/match"].id));
  for (const r of racks)
    if (!ids.has(r["lexi/net/rack"].mid))
      destroy(r);
  for (const b of bags)
    if (!ids.has(b["lexi/net/bag"].mid))
      destroy(b);
}
function startMatch(a, b, now) {
  const bag = freshBag();
  const r0 = bag.splice(-7), r1 = bag.splice(-7);
  const first = randInt(2);
  const id = 1 + randInt(4000000000);
  spawn({ "lexi/net/match": {
    id,
    p0: a.player,
    p1: b.player,
    r0: a["lexi/net/seat"].rating,
    r1: b["lexi/net/seat"].rating,
    turn: first,
    first,
    bagN: bag.length,
    rackN: [7, 7],
    applied: [a["lexi/net/seat"].subN, b["lexi/net/seat"].subN],
    turnAt: now,
    startAt: now,
    lastBy: -1,
    result: -1
  } });
  const t = new Array(100).fill(0);
  bag.forEach((v, k) => t[k] = v);
  const bg = spawn({ "lexi/net/bag": { mid: id, tiles: t, n: bag.length } });
  const pad = (x) => {
    const o = new Array(7).fill(0);
    x.forEach((v, k) => o[k] = v);
    return o;
  };
  const ra = spawn({ player: a.player, "lexi/net/rack": { mid: id, tiles: pad(r0), n: 7 } });
  spawn({ player: b.player, "lexi/net/rack": { mid: id, tiles: pad(r1), n: 7 } });
}
function act(M, R, B, k, S, now) {
  const rack = rackOf(R);
  if (S.subK === 2) {
    record(M, k, 2, 0, -1, -1, 0, false);
    M.scoreless++;
    return 0;
  }
  if (S.subK === 3) {
    if (M.bagN < 7 || B.n < 7)
      return 3;
    const out = Array.from(S.subL).slice(0, S.subC).map((c) => c === 27 ? 27 : c & 31);
    if (!out.length)
      return 3;
    const left = rack.slice();
    for (const c of out) {
      const j = left.indexOf(c);
      if (j < 0)
        return 1;
      left.splice(j, 1);
    }
    const bag = bagOf(B);
    while (left.length < 7 && bag.length)
      left.push(bag.pop());
    for (const c of out)
      bag.splice(randInt(bag.length + 1), 0, c);
    setBag(B, bag);
    setRack(R, left);
    M.bagN = bag.length;
    const rn = M.rackN.slice();
    rn[k] = left.length;
    M.rackN = rn;
    record(M, k, 3, 0, -1, -1, out.length, false);
    M.scoreless++;
    return 0;
  }
  if (S.subK !== 1)
    return 1;
  const n = S.subC;
  if (n < 1 || n > 7)
    return 1;
  const board = Array.from(M.board).map((c) => c ? { l: L(c), blank: c > 32 } : null);
  const left = rack.slice(), placed = [], cells = new Set;
  for (let j = 0;j < n; j++) {
    const i = S.subI[j], c = S.subL[j];
    if (i < 0 || i > 224 || board[i] || cells.has(i) || !(c & 31) || (c & 31) > 26)
      return 1;
    cells.add(i);
    const blank = c > 32, need = blank ? 27 : c;
    const q = left.indexOf(need);
    if (q < 0)
      return 1;
    left.splice(q, 1);
    placed.push({ i, l: L(c), blank });
  }
  const res = judge(board, placed, isWord);
  if (!res.ok)
    return 2;
  const b = Array.from(M.board);
  for (const p of placed)
    b[p.i] = code(p.l, p.blank);
  M.board = b;
  const sc = M.score.slice();
  sc[k] += res.total;
  M.score = sc;
  const bag = bagOf(B);
  while (left.length < 7 && bag.length)
    left.push(bag.pop());
  setBag(B, bag);
  setRack(R, left);
  M.bagN = bag.length;
  const rn = M.rackN.slice();
  rn[k] = left.length;
  M.rackN = rn;
  const main = res.words[0].cells;
  const last = new Array(7).fill(-1);
  placed.forEach((p, j) => last[j] = p.i);
  M.last = last;
  M.lastN = placed.length;
  M.lastBy = k;
  M.lastScore = res.total;
  record(M, k, 1, res.total, main[0], main[main.length - 1], placed.length, res.bingo);
  M.scoreless = 0;
  return 0;
}
function record(M, by, kind, score, a, b, c, bingo) {
  const n = M.mvN;
  if (n >= 120)
    return;
  const set = (f, v) => {
    const x = M[f].slice();
    x[n] = v;
    M[f] = x;
  };
  set("mvBy", by);
  set("mvK", kind);
  set("mvScore", score);
  set("mvA", a);
  set("mvB", b);
  set("mvC", c);
  set("mvBingo", bingo ? 1 : 0);
  M.mvN = n + 1;
}
function endTurn(M, R, B, k, now) {
  M.turns++;
  if (R[k].n === 0 && M.bagN === 0)
    return finish(M, R, k, 0, -1, now, k);
  if (M.scoreless >= 6)
    return finish(M, R, -1, 0, -1, now);
  M.turn = 1 - k;
  M.turnAt = now;
}
function finish(M, R, winner, how, loser, now, outIdx = -1) {
  const sums = R.map((r) => rackOf(r).reduce((s, c) => s + (c === 27 ? 0 : VALUES[L(c)] || 0), 0));
  const sc = M.score.slice(), ep = [0, 0];
  if (how === 0) {
    for (let k = 0;k < 2; k++) {
      sc[k] -= sums[k];
      ep[k] = -sums[k];
    }
    if (outIdx >= 0) {
      sc[outIdx] += sums[1 - outIdx];
      ep[outIdx] = sums[1 - outIdx];
    }
  }
  M.score = sc;
  M.endPts = ep;
  const left = new Array(14).fill(0);
  R.forEach((r, k) => rackOf(r).forEach((c, j) => left[k * 7 + j] = c));
  M.left = left;
  const res = how === 0 ? sc[0] > sc[1] ? 0 : sc[1] > sc[0] ? 1 : -1 : winner;
  M.result = res;
  M.how = how;
  const s0 = res === 0 ? 1 : res === 1 ? 0 : 0.5;
  M.newR = [elo(M.r0, M.r1, s0), elo(M.r1, M.r0, 1 - s0)];
  M.over = 1;
  M.overAt = now;
}
