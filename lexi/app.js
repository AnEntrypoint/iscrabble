import { U, pool, tryLoad, applySound, applyTiles } from "./ui/core.js";
import { pageGame } from "./ui/board.js";
import { pageModes, pageRules, pageStats, pageTitle, pageShop } from "./ui/pages.js";
import { pageHandoff, pageResults } from "./ui/results.js";
import { pageQueue } from "./ui/pages.js";
import { sync } from "./net/client.js";
export function step(dt) {
  U.T += dt;
  if (U.T - U.lastLoad > 3 && (!U.BOT || !U.SND || !U.ART.fontUI || !U.TXT || !U.DEF)) {
    U.lastLoad = U.T;
    tryLoad();
  }
  if (U.SND && !U._sndOn && U.SND.music) {
    U._sndOn = true;
    try {
      applySound();
    } catch {}
  }
  if (U.SND?.unlock && !U._unlocked) {
    const kb = U.KB?.["lexi/keys"];
    let any = pointer.down;
    if (!any && kb)
      for (const k in kb) {
        if (kb[k]?.pressed) {
          any = true;
          break;
        }
      }
    if (any) {
      U._unlocked = true;
      try {
        U.SND.unlock();
      } catch {}
    }
  }
  U.seen = new Set;
  if (!U.KB) {
    try {
      U.KB = spawn({ "lexi/keys": {} });
    } catch (e) {
      U.KB = null;
    }
  }
  try {
    applyTiles();
  } catch {}
  try {
    sync();
  } catch (e) {
    console.error("online", e);
  }
  try {
    if (U.page === "title")
      pageTitle();
    else if (U.page === "queue")
      pageQueue();
    else if (U.page === "modes")
      pageModes();
    else if (U.page === "rules")
      pageRules();
    else if (U.page === "stats")
      pageStats();
    else if (U.page === "shop")
      pageShop();
    else if (U.page === "handoff" && U.G)
      pageHandoff();
    else if (U.page === "results" && U.G)
      pageResults();
    else if (U.page === "game" && U.G)
      pageGame();
    else {
      U.page = "title";
      pageTitle();
    }
  } catch (e) {
    console.error("lexidome", e);
  }
  for (const [k, b] of pool)
    if (!U.seen.has(k)) {
      destroy(b);
      pool.delete(k);
    }
}
