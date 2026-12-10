import { FEATS, BOARDS } from "./keys.js";
export const schema = { kind: "u8", i: "u8", v: "f32" };
export function step(t) {
  const a = t["lexi/feats/ask"];
  if (!a || !a.kind)
    return;
  const who = t.player;
  if (!who)
    return;
  if (a.kind === 1 && a.i < FEATS.length)
    spawn({ player: who, "lexi/feats/milestone": { name: FEATS[a.i], step: 1, done: false } });
  else if (a.kind === 2 && a.i < BOARDS.length && isFinite(a.v))
    spawn({ player: who, "lexi/feats/score": { board: BOARDS[a.i], value: a.v, done: false } });
  destroy(t);
}
