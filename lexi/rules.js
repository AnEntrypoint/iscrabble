export const N = 15, CENTER = 112;
export const VALUES = { A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10, "?": 0 };
export const COUNTS = { A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1, "?": 2 };
export const BINGO = 50;
const TW = [0, 7, 14, 105, 119, 210, 217, 224];
const DW = [16, 28, 32, 42, 48, 56, 64, 70, 154, 160, 168, 176, 182, 192, 196, 208, 112];
const TL = [20, 24, 76, 80, 84, 88, 136, 140, 144, 148, 200, 204];
const DL = [3, 11, 36, 38, 45, 52, 59, 92, 96, 98, 102, 108, 116, 122, 126, 128, 132, 165, 172, 179, 186, 188, 213, 221];
export const PREMIUM = new Array(225).fill("");
for (const i of TW)
  PREMIUM[i] = "TW";
for (const i of DW)
  PREMIUM[i] = "DW";
for (const i of TL)
  PREMIUM[i] = "TL";
for (const i of DL)
  PREMIUM[i] = "DL";
export function newBag(rand = Math.random) {
  const bag = [];
  for (const k in COUNTS)
    for (let n = 0;n < COUNTS[k]; n++)
      bag.push(k);
  for (let i = bag.length - 1;i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}
export function draw(bag, rack) {
  while (rack.length < 7 && bag.length)
    rack.push(bag.pop());
  return rack;
}
export const tileValue = (t) => t.blank ? 0 : VALUES[t.l];
export function judge(board, placed, isWord) {
  if (!placed.length)
    return { ok: false, reason: "lay some tiles first" };
  const at = new Map(placed.map((p) => [p.i, p]));
  const get = (r, c) => r < 0 || c < 0 || r >= N || c >= N ? null : at.get(r * N + c) || board[r * N + c];
  const rows = new Set(placed.map((p) => Math.floor(p.i / N))), cols = new Set(placed.map((p) => p.i % N));
  let dir;
  if (rows.size === 1)
    dir = 0;
  else if (cols.size === 1)
    dir = 1;
  else
    return { ok: false, reason: "tiles must share one row or column" };
  const empty = board.every((t) => !t);
  if (empty && !at.has(CENTER))
    return { ok: false, reason: "the first word must cross the center star" };
  if (empty && placed.length < 2)
    return { ok: false, reason: "a word needs two letters" };
  const r0 = Math.floor(placed[0].i / N), c0 = placed[0].i % N;
  const idx = placed.map((p) => dir === 0 ? p.i % N : Math.floor(p.i / N));
  const lo = Math.min(...idx), hi = Math.max(...idx);
  for (let k = lo;k <= hi; k++)
    if (!(dir === 0 ? get(r0, k) : get(k, c0)))
      return { ok: false, reason: "no gaps inside a word" };
  const wordAt = (r, c, d) => {
    const dr = d === 1 ? 1 : 0, dc = d === 0 ? 1 : 0;
    while (get(r - dr, c - dc)) {
      r -= dr;
      c -= dc;
    }
    const cells = [];
    while (get(r, c)) {
      cells.push(r * N + c);
      r += dr;
      c += dc;
    }
    return cells;
  };
  const words = [];
  const scoreCells = (cells) => {
    let sum = 0, mult = 1, word = "";
    for (const i of cells) {
      const t = at.get(i) || board[i];
      word += t.l;
      let v = tileValue(t);
      if (at.has(i)) {
        const p = PREMIUM[i];
        if (p === "DL")
          v *= 2;
        else if (p === "TL")
          v *= 3;
        else if (p === "DW")
          mult *= 2;
        else if (p === "TW")
          mult *= 3;
      }
      sum += v;
    }
    return { word, score: sum * mult, cells };
  };
  const main = wordAt(r0, c0, dir);
  if (main.length >= 2)
    words.push(scoreCells(main));
  for (const p of placed) {
    const cross = wordAt(Math.floor(p.i / N), p.i % N, 1 - dir);
    if (cross.length >= 2)
      words.push(scoreCells(cross));
  }
  if (!words.length)
    return { ok: false, reason: "a word needs two letters" };
  if (!empty && !words.some((w) => w.cells.some((i) => board[i])))
    return { ok: false, reason: "your word must touch the tiles already down" };
  const bad = words.filter((w) => !isWord(w.word));
  if (bad.length)
    return { ok: false, reason: `${bad.map((w) => w.word).join(", ")} ${bad.length > 1 ? "are" : "is"} not a word`, bad, words };
  const bingo = placed.length === 7;
  const total = words.reduce((s, w) => s + w.score, 0) + (bingo ? BINGO : 0);
  return { ok: true, words, total, bingo };
}
