#!/usr/bin/env bash
set -euo pipefail
cd "$(cd "$(dirname "$0")/.." && pwd)"
for f in $(find lexi -name "*.js" | sort) runtime.js main.js net/sync.js; do
  node --check "$f"
done
echo "syntax ok"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cat > "$tmp/check.mjs" <<EOF
import { readFile } from "node:fs/promises";
globalThis.files = { bytes: async (p) => new Uint8Array(await readFile(process.cwd() + "/" + String(p).replace(/^cdn\//, "assets/"))) };
EOF
cat >> "$tmp/check.mjs" <<EOF
const dict = await import("$(pwd)/lexi/dict.js");
const { load, ready, isWord, WORDS } = dict;
const { N, CENTER, VALUES, COUNTS, PREMIUM, judge } = await import("$(pwd)/lexi/rules.js");
const { bestMove } = await import("$(pwd)/lexi/bot.js");
let bad = 0;
const totalTiles = Object.values(COUNTS).reduce((a, b) => a + b, 0);
if (totalTiles !== 100) { console.log("TILE COUNT FAIL", totalTiles); bad++; }
if (PREMIUM[CENTER] !== "DW") { console.log("CENTER PREMIUM FAIL", PREMIUM[CENTER]); bad++; }
load();
for (let i = 0; i < 200 && !ready(); i++) await new Promise((r) => setTimeout(r, 50));
if (!ready()) { console.log("DICT NEVER READY"); process.exit(1); }
console.log("words decoded", WORDS.size, "list", dict.LIST.length);
if (WORDS.size < 160000) { console.log("DICT TOO SMALL"); bad++; }
for (const w of ["HELLO", "AA", "QAT", "SCRABBLE", "AARDVARK"]) if (!isWord(w)) { console.log("MISSING WORD", w); bad++; }
for (const w of ["ZZZZZ", "NOTAWORDXYZ"]) if (isWord(w)) { console.log("PHANTOM WORD", w); bad++; }
const cell = (i, l, blank = false) => ({ i, l, blank });
const hello = "HELLO".split("").map((l, k) => cell(CENTER - 2 + k, l));
const r1 = judge(new Array(225).fill(null), hello, isWord);
if (!r1.ok || r1.total !== 16) { console.log("JUDGE HELLO FAIL", JSON.stringify(r1)); bad++; }
const r2 = judge(new Array(225).fill(null), "ZZZZZ".split("").map((l, k) => cell(CENTER - 2 + k, l)), isWord);
if (r2.ok) { console.log("JUDGE BAD WORD ACCEPTED"); bad++; }
const r3 = judge(new Array(225).fill(null), [cell(0, "A"), cell(1, "A")], isWord);
if (r3.ok) { console.log("JUDGE OFF-CENTER FIRST MOVE ACCEPTED"); bad++; }
const mv = bestMove(new Array(225).fill(null), ["C", "A", "R", "E", "T", "S", "U"], { level: "hard", isWord, words: dict.LIST });
if (!mv || !mv.placed || !mv.placed.length) {
  console.log("BOT NO MOVE");
  bad++;
} else {
  const r4 = judge(new Array(225).fill(null), mv.placed, isWord);
  if (!r4.ok) { console.log("BOT MOVE ILLEGAL", JSON.stringify(mv).slice(0, 200), JSON.stringify(r4)); bad++; }
  else if (typeof mv.score === "number" && r4.total !== mv.score) { console.log("BOT SCORE MISMATCH judge", r4.total, "bot", mv.score); bad++; }
  else console.log("bot move", mv.word || "", "judge", r4.total);
}
console.log("checks done, bad", bad);
if (bad) process.exit(1);
EOF
node "$tmp/check.mjs"
if command -v bun >/dev/null 2>&1; then
  mkdir -p "$tmp/mirror"
  cp -r scripts lexi "$tmp/mirror/"
  bash "$tmp/mirror/scripts/sync.sh" "$(cd ../i-scrabble 2>/dev/null && pwd || echo /data/workspace/i-scrabble)"
  drift=0
  for f in $(cd lexi && find . -name "*.js"); do
    if ! cmp -s "$tmp/mirror/lexi/$f" "lexi/$f"; then echo "SYNC DRIFT lexi/$f"; drift=1; fi
  done
  if [ "$drift" = 1 ]; then echo "run scripts/sync.sh and commit the result"; exit 1; fi
  echo "sync ok"
else
  echo "bun not found: sync drift not checked"
fi
echo "validate ok"
