#!/usr/bin/env bash
set -euo pipefail
src="${1:-/data/workspace/i-scrabble}"
dst="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$dst/lexi"
SRC="$src" DST="$dst" bun -e '
const fs = require("fs");
const path = require("path");
const transpiler = new Bun.Transpiler({ loader: "js" });
function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith(".js")) {
      const rel = path.relative(process.env.SRC, p);
      const out = path.join(process.env.DST, rel);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const code = fs.readFileSync(p, "utf8");
      fs.writeFileSync(out, transpiler.transformSync(code));
    }
  }
}
walk(process.env.SRC + "/lexi");
'
