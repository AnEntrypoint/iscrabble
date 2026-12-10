export const schema = { word: "text", def: "text", done: "bool", error: "text" };
export const starts = { done: false };
export const job = {
  prompt: {
    system: "You are the dictionary of a Scrabble game. Given one English word valid in Scrabble, answer with a plain short definition of under 20 words: no quotes, no word itself repeated, no preamble. If it has several senses, give the most common. If it is an inflection (plural, past tense), define the base word briefly.",
    user: "{word}",
    output: ["def"],
    model: "fast"
  }
};
const cache = new Map;
const waiting = new Map;
export function define(word) {
  const w = String(word || "").toUpperCase().replace(/[^A-Z]/g, "");
  if (!w)
    return Promise.resolve("");
  if (cache.has(w))
    return cache.get(w);
  const p = new Promise((resolve) => {
    let t;
    try {
      t = spawn({ "lexi/define": { word: w.toLowerCase(), done: false } });
    } catch (e) {
      resolve("");
      return;
    }
    waiting.set(t, { resolve, until: Date.now() + 25000, word: w });
  }).then((s) => {
    if (!s)
      cache.delete(w);
    return s;
  });
  cache.set(w, p);
  return p;
}
const tidy = (s) => {
  s = String(s || "").replace(/\s+/g, " ").trim().replace(/^["'“]+|["'”]+$/g, "");
  const words = s.split(" ");
  if (words.length > 22)
    s = words.slice(0, 20).join(" ") + "…";
  return s;
};
export function step(t) {
  let w = waiting.get(t);
  if (!w) {
    const word = String(t["lexi/define"].word || "").toUpperCase();
    for (const [k, v] of waiting)
      if (v.word === word) {
        waiting.delete(k);
        waiting.set(t, v);
        w = v;
        break;
      }
    if (!w)
      return;
  }
  const d = t["lexi/define"];
  if (d.done || d.error || Date.now() > w.until) {
    const text = d.done && !d.error && d.def !== "…" ? tidy(d.def) : "";
    waiting.delete(t);
    w.resolve(text);
    destroy(t);
  }
}
