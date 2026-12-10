import "./net/sync.js";
import { starts } from "./lexi/keys.js";
import { step } from "./lexi/app.js";
import { step as refereeStep } from "./lexi/net/referee.js";

globalThis.__kbStarts = starts;
on("frame", (t, dt) => {
  step(dt);
  if (globalThis.__refereeDuty?.()) {
    try { refereeStep(dt); } catch (e) { console.error("referee", e); }
  }
});
