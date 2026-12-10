export const server = true;
export const schema = { board: "text", value: "f32", done: "bool", error: "text" };
export const starts = { done: false };
export const job = { score: true };
export function step(t) {
  const s = t["lexi/feats/score"];
  if (s && (s.done || s.error))
    destroy(t);
}
