export const WORDS = new Set;
export let LIST = [];
let loading = null, done = 0, total = 1, finished = false;
export const ready = () => LIST.length > 0;
export const progress = () => finished ? 1 : Math.min(0.999, done / total);
const SLICE_LINES = 1300;
export function load() {
  loading ??= files.bytes("cdn/value.3e953d5f969648b1fb7dca0e2cc99cfd7bb8f93b076818b6c0a7bf06833acc4f.txt").then((bytes) => new Promise((resolve) => {
    bytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    total = bytes.length || 1;
    const dec = new TextDecoder;
    const out = [];
    let pos = 0, prev = "";
    const pump = () => {
      if (finished)
        return true;
      let n = 0;
      while (pos < bytes.length) {
        let end = Math.min(bytes.length, pos + 2048);
        while (end < bytes.length && bytes[end - 1] !== 10)
          end++;
        const lines = dec.decode(bytes.subarray(pos, end)).split(`
`);
        for (const line of lines) {
          if (!line)
            continue;
          const k = line.charCodeAt(0) - 48;
          const w = prev.slice(0, k) + line.slice(1).toUpperCase();
          out.push(w);
          WORDS.add(w);
          prev = w;
          n++;
        }
        pos = end;
        done = pos;
        if (n >= SLICE_LINES)
          return false;
      }
      LIST = out;
      finished = true;
      done = total;
      resolve(true);
      return true;
    };
    if (pump())
      return;
    if (typeof on === "function") {
      let off = null;
      off = on("frame", () => {
        if (pump() && typeof off === "function")
          off();
      });
    } else {
      const tick = () => {
        if (!pump())
          setTimeout(tick, 0);
      };
      setTimeout(tick, 0);
    }
  }));
  return loading;
}
export const isWord = (w) => WORDS.has(w.toUpperCase());
