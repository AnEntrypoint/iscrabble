export const server = true;
export const schema = { name: "text", step: "u32", done: "bool", error: "text" };
export const starts = { done: false };
export const job = { milestone: true };
export function step(t) {
  const m = t["lexi/feats/milestone"];
  if (m && (m.done || m.error))
    destroy(t);
}
