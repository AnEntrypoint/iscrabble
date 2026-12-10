import { N, CENTER, VALUES, PREMIUM, judge } from "./rules.js";
const ALL = (1 << 26) - 1;
const V = new Int32Array(26);
for (let c = 0;c < 26; c++)
  V[c] = VALUES[String.fromCharCode(65 + c)];
const LM = new Int8Array(225), WM = new Int8Array(225);
for (let i = 0;i < 225; i++) {
  const p = PREMIUM[i];
  LM[i] = p === "DL" ? 2 : p === "TL" ? 3 : 1;
  WM[i] = p === "DW" ? 2 : p === "TW" ? 3 : 1;
}
let T = null;
export function trie(words) {
  if (T && T.src === words)
    return T;
  let list = words, prev = "", n = 1, sorted = true;
  for (const w of list) {
    if (w < prev) {
      sorted = false;
      break;
    }
    prev = w;
  }
  if (!sorted)
    list = [...words].sort();
  prev = "";
  for (const w of list) {
    if (w.length > N || w.length < 2)
      continue;
    let k = 0;
    const m = Math.min(w.length, prev.length);
    while (k < m && w.charCodeAt(k) === prev.charCodeAt(k))
      k++;
    n += w.length - k;
    prev = w;
  }
  const ch = new Int32Array(n).fill(-1), sib = new Int32Array(n).fill(-1);
  const let_ = new Uint8Array(n), mask = new Uint32Array(n), term = new Uint8Array(n);
  const stack = new Int32Array(N + 2);
  let cnt = 1;
  prev = "";
  for (const w of list) {
    if (w.length > N || w.length < 2)
      continue;
    let k = 0;
    const m = Math.min(w.length, prev.length);
    while (k < m && w.charCodeAt(k) === prev.charCodeAt(k))
      k++;
    let p = stack[k];
    for (let j = k;j < w.length; j++) {
      const c = w.charCodeAt(j) - 65, nd = cnt++;
      let_[nd] = c;
      if (ch[p] === -1)
        ch[p] = nd;
      else
        sib[stack[j + 1]] = nd;
      mask[p] |= 1 << c;
      stack[j + 1] = nd;
      p = nd;
    }
    term[p] = 1;
    prev = w;
  }
  T = { src: words, ch, sib, let_, mask, term, nodes: cnt };
  return T;
}
function child(p, c) {
  if (!(T.mask[p] >>> c & 1))
    return -1;
  for (let x = T.ch[p];x !== -1; x = T.sib[x])
    if (T.let_[x] === c)
      return x;
  return -1;
}
const G = new Int8Array(225), BK = new Uint8Array(225), X = new Uint32Array(225), XS = new Int32Array(225), HX = new Uint8Array(225);
const IDX = [new Int32Array(225), new Int32Array(225)];
for (let r = 0;r < N; r++)
  for (let c = 0;c < N; c++) {
    IDX[0][r * N + c] = r * N + c;
    IDX[1][r * N + c] = c * N + r;
  }
const rk = new Int32Array(27);
const pl = new Int8Array(N).fill(-1), pb = new Uint8Array(N), lp = new Int8Array(N), lpb = new Uint8Array(N);
let row = 0, anchor = 0, wStart = 0, dir = 0, out = null, map = IDX[0];
function prepare(board, d) {
  map = IDX[d];
  dir = d;
  for (let g = 0;g < 225; g++) {
    const t = board[map[g]];
    G[g] = t ? t.l.charCodeAt(0) - 65 : -1;
    BK[g] = t && t.blank ? 1 : 0;
  }
  for (let r = 0;r < N; r++)
    for (let c = 0;c < N; c++) {
      const g = r * N + c;
      if (G[g] >= 0) {
        X[g] = 0;
        HX[g] = 0;
        continue;
      }
      const up = r > 0 && G[g - N] >= 0, dn = r < N - 1 && G[g + N] >= 0;
      if (!up && !dn) {
        X[g] = ALL;
        HX[g] = 0;
        XS[g] = 0;
        continue;
      }
      let top = r;
      while (top > 0 && G[(top - 1) * N + c] >= 0)
        top--;
      let sum = 0, node = 0;
      for (let k = top;k < r; k++) {
        const q = k * N + c;
        sum += BK[q] ? 0 : V[G[q]];
        if (node >= 0)
          node = child(node, G[q]);
      }
      let bot = r;
      while (bot < N - 1 && G[(bot + 1) * N + c] >= 0)
        bot++;
      for (let k = r + 1;k <= bot; k++) {
        const q = k * N + c;
        sum += BK[q] ? 0 : V[G[q]];
      }
      let m = 0;
      if (node >= 0)
        for (let x = T.ch[node];x !== -1; x = T.sib[x]) {
          let y = x;
          for (let k = r + 1;k <= bot && y >= 0; k++)
            y = child(y, G[k * N + c]);
          if (y >= 0 && T.term[y])
            m |= 1 << T.let_[x];
        }
      X[g] = m;
      HX[g] = 1;
      XS[g] = sum;
    }
}
function record(end) {
  let sum = 0, mult = 1, cross = 0, count = 0, word = "";
  const placed = [];
  for (let col = wStart;col < end; col++) {
    const g = row * N + col;
    if (G[g] >= 0) {
      sum += BK[g] ? 0 : V[G[g]];
      word += String.fromCharCode(65 + G[g]);
      continue;
    }
    const c = pl[col], i = map[g], v = pb[col] ? 0 : V[c] * LM[i];
    sum += v;
    mult *= WM[i];
    count++;
    if (HX[g])
      cross += (XS[g] + v) * WM[i];
    const l = String.fromCharCode(65 + c);
    word += l;
    placed.push({ i, l, blank: !!pb[col] });
  }
  if (dir === 1 && count === 1 && (placed[0] && HX[row * N + (placed[0].i / N | 0)]))
    return;
  out.push({ placed, word, tiles: count, score: sum * mult + cross + (count === 7 ? 50 : 0), start: map[row * N + wStart], dir });
}
function extendRight(node, col) {
  if (col >= N) {
    if (col > anchor && T.term[node])
      record(col);
    return;
  }
  const g = row * N + col;
  if (G[g] >= 0) {
    const x = child(node, G[g]);
    if (x >= 0)
      extendRight(x, col + 1);
    return;
  }
  if (col > anchor && T.term[node])
    record(col);
  const allowed = T.mask[node] & X[g];
  if (!allowed)
    return;
  for (let x = T.ch[node];x !== -1; x = T.sib[x]) {
    const c = T.let_[x];
    if (!(allowed >>> c & 1))
      continue;
    pl[col] = c;
    if (rk[c] > 0) {
      rk[c]--;
      pb[col] = 0;
      extendRight(x, col + 1);
      rk[c]++;
    }
    if (rk[26] > 0) {
      rk[26]--;
      pb[col] = 1;
      extendRight(x, col + 1);
      rk[26]++;
    }
  }
  pl[col] = -1;
  pb[col] = 0;
}
function leftPart(node, len, limit) {
  wStart = anchor - len;
  for (let k = 0;k < len; k++) {
    pl[wStart + k] = lp[k];
    pb[wStart + k] = lpb[k];
  }
  extendRight(node, anchor);
  for (let k = 0;k < len; k++) {
    pl[anchor - len + k] = -1;
    pb[anchor - len + k] = 0;
  }
  if (len >= limit)
    return;
  for (let x = T.ch[node];x !== -1; x = T.sib[x]) {
    const c = T.let_[x];
    lp[len] = c;
    if (rk[c] > 0) {
      rk[c]--;
      lpb[len] = 0;
      leftPart(x, len + 1, limit);
      rk[c]++;
    }
    if (rk[26] > 0) {
      rk[26]--;
      lpb[len] = 1;
      leftPart(x, len + 1, limit);
      rk[26]++;
    }
  }
}
export function allMoves(board, rack, words) {
  trie(words);
  rk.fill(0);
  for (const l of rack) {
    if (l === "?" || l === " ")
      rk[26]++;
    else {
      const c = l.toUpperCase().charCodeAt(0) - 65;
      if (c >= 0 && c < 26)
        rk[c]++;
    }
  }
  const tilesIn = rack.length;
  out = [];
  const empty = board.every((t) => !t);
  for (let d = 0;d < 2; d++) {
    if (empty && d === 1)
      break;
    prepare(board, d);
    for (row = 0;row < N; row++) {
      for (let col = 0;col < N; col++) {
        const g = row * N + col;
        if (G[g] >= 0)
          continue;
        const isAnchor = empty ? g === CENTER : col > 0 && G[g - 1] >= 0 || col < N - 1 && G[g + 1] >= 0 || row > 0 && G[g - N] >= 0 || row < N - 1 && G[g + N] >= 0;
        if (!isAnchor)
          continue;
        anchor = col;
        if (col > 0 && G[g - 1] >= 0) {
          let s = col - 1;
          while (s > 0 && G[row * N + s - 1] >= 0)
            s--;
          let node = 0;
          for (let k = s;k < col && node >= 0; k++)
            node = child(node, G[row * N + k]);
          if (node >= 0) {
            wStart = s;
            extendRight(node, col);
          }
        } else {
          let limit = 0;
          for (let k = col - 1;k >= 0; k--) {
            const q = row * N + k;
            if (G[q] >= 0 || q - 1 >= row * N && k > 0 && G[q - 1] >= 0 || row > 0 && G[q - N] >= 0 || row < N - 1 && G[q + N] >= 0 || empty && q === CENTER)
              break;
            limit++;
          }
          leftPart(0, 0, Math.min(limit, tilesIn - 1));
        }
      }
    }
  }
  const res = out;
  out = null;
  return res;
}
const LV = { A: 1, B: -2, C: 0.5, D: 0, E: 1.5, F: -2, G: -2.5, H: 1, I: -0.5, J: -2.5, K: -1.5, L: -0.5, M: 0.5, N: 0, O: -1.5, P: -0.5, Q: -7, R: 1.5, S: 8, T: 0, U: -3, V: -5.5, W: -4, X: 3.5, Y: -1, Z: 3, "?": 25 };
export function leaveValue(letters) {
  let v = 0, vow = 0, con = 0;
  const seen = {};
  for (const l of letters) {
    v += LV[l] ?? 0;
    if (seen[l])
      v -= l === "?" ? 15 : l === "S" ? 4 : 3;
    seen[l] = (seen[l] || 0) + 1;
    if ("AEIOU".includes(l))
      vow++;
    else if (l !== "?")
      con++;
  }
  if (seen.Q && !seen.U && !seen["?"])
    v -= 4;
  if (letters.length)
    v -= 1.5 * Math.max(0, Math.abs(vow - con) - 1);
  if (letters.length >= 2 && vow === 0 && !seen["?"])
    v -= 3;
  if (letters.length >= 2 && con === 0 && !seen["?"])
    v -= 3;
  return v;
}
function leaveOf(rack, placed) {
  const left = rack.map((l) => l === " " ? "?" : l.toUpperCase());
  for (const p of placed) {
    const k = left.indexOf(p.blank ? "?" : p.l);
    if (k >= 0)
      left.splice(k, 1);
  }
  return left;
}
function finish(board, m, isWord, rack) {
  const j = judge(board, m.placed, isWord || (() => true));
  if (!j.ok)
    return null;
  return { placed: m.placed, total: j.total, words: j.words, bingo: j.bingo, leave: leaveOf(rack, m.placed) };
}
export function bestMove(board, rack, { level = "hard", isWord, words, bag } = {}) {
  if (!rack || !rack.length || !words || !words.length)
    return null;
  const moves = allMoves(board, rack, words);
  if (!moves.length)
    return null;
  let order;
  if (level === "hard") {
    const endgame = bag === 0;
    for (const m of moves) {
      const left = leaveOf(rack, m.placed);
      m.eq = endgame ? m.score - 2 * left.reduce((s, l) => s + (VALUES[l] || 0), 0) + (left.length ? 0 : 10) : m.score + 0.8 * leaveValue(left);
    }
    order = moves.sort((a, b) => b.eq - a.eq);
  } else {
    let pool = moves;
    if (level === "easy") {
      const short = moves.filter((m) => m.tiles <= 4 && m.word.length <= 5);
      if (short.length)
        pool = short;
    }
    pool.sort((a, b) => a.score - b.score);
    const p = (level === "easy" ? 0.35 : 0.7) + (Math.random() - 0.5) * 0.12;
    const k = Math.max(0, Math.min(pool.length - 1, Math.round(p * (pool.length - 1))));
    order = [pool[k], ...pool.slice(k + 1), ...pool.slice(0, k).reverse()];
  }
  for (const m of order) {
    const r = finish(board, m, isWord, rack);
    if (r)
      return r;
  }
  return null;
}
export function hint(board, rack, isWord, words) {
  return bestMove(board, rack, { level: "hard", isWord, words });
}
export function exchangePick(rack) {
  const r = rack.map((l) => l === " " ? "?" : l.toUpperCase());
  let best = -1, bestV = -1 / 0;
  for (let s = 0;s < (1 << r.length) - 1; s++) {
    const kept = r.filter((_, k) => s >> k & 1);
    const v = leaveValue(kept) + kept.length * 0.3;
    if (v > bestV) {
      bestV = v;
      best = s;
    }
  }
  return r.filter((_, k) => !(best >> k & 1));
}
export function analyze(board, rack, { isWord, words, n = 5 } = {}) {
  if (!rack || !rack.length || !words || !words.length)
    return [];
  const moves = allMoves(board, rack, words).sort((a, b) => b.score - a.score);
  const res = [], seen = new Set, ok = isWord || (() => true);
  for (const m of moves) {
    if (res.length >= n)
      break;
    const key = m.word + "@" + m.start + (m.dir ? "d" : "a");
    if (seen.has(key))
      continue;
    const j = judge(board, m.placed, ok);
    if (!j.ok)
      continue;
    seen.add(key);
    const main = j.words[0];
    const s = main ? main.cells[0] : m.start;
    const dir = main && main.cells.length > 1 ? main.cells[1] - main.cells[0] === 1 ? "across" : "down" : m.dir ? "down" : "across";
    res.push({
      word: main ? main.word : m.word,
      score: j.total,
      cells: m.placed.map((p) => ({ i: p.i, l: p.l, blank: !!p.blank })),
      row: s / N | 0,
      col: s % N,
      dir,
      bingo: !!j.bingo
    });
  }
  return res;
}
export function radar(board, rack, isWord, words) {
  const cover = new Set;
  if (!rack || !rack.length || !words || !words.length)
    return cover;
  for (const m of allMoves(board, rack, words))
    for (const p of m.placed)
      cover.add(p.i);
  return cover;
}
