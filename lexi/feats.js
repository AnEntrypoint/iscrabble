import { FEATS, BOARDS } from "./feats/keys.js";

export { FEATS, BOARDS };
const sentFeat = new Set;
const bestPost = new Map;
const queue = [];
function send(kind, i, v) {
  if (typeof me === "undefined" || !me)
    return false;
  spawn({ player: me, "lexi/feats/ask": { kind, i, v } });
  return true;
}
export function flush() {
  try {
    while (queue.length) {
      const q = queue[0];
      if (!send(q[0], q[1], q[2]))
        return;
      queue.shift();
    }
  } catch (e) {}
}
export function award(key) {
  try {
    const i = FEATS.indexOf(String(key));
    if (i < 0 || sentFeat.has(i))
      return false;
    sentFeat.add(i);
    flush();
    if (!send(1, i, 0)) {
      queue.push([1, i, 0]);
      return false;
    }
    return true;
  } catch (e) {
    return false;
  }
}
export function post(board, value) {
  try {
    const i = BOARDS.indexOf(String(board));
    const v = Number(value);
    if (i < 0 || !isFinite(v))
      return false;
    const was = bestPost.get(i);
    if (was !== undefined && v <= was)
      return false;
    bestPost.set(i, v);
    flush();
    if (!send(2, i, v)) {
      queue.push([2, i, v]);
      return false;
    }
    return true;
  } catch (e) {
    return false;
  }
}
