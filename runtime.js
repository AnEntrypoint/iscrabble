const stage = document.getElementById("glass");
const callbacks = [];
const pendingPress = new Set();
const pressed = new Set();
const heldEls = new Set();
const releasedEls = new Set();
const canvas = { width: 0, height: 0, safeArea: [0, 0, 0, 0] };
const pointer = { x: 0, y: 0, dx: 0, dy: 0, down: false, buttons: 0, touch: false, wheel: 0, pointers: [] };
const pointersMap = new Map();
globalThis.pointers = pointer.pointers;
let physicalDown = false;
let showDown = false;
let lastFrame = null;
let seq = 0;

const fixFonts = (css) => css.replace(/cdn\//g, "assets/");

function compile(id, css) {
  const nested = [];
  const base = css.replace(/&(:[\w-]+)\s*\{([^}]*)\}/g, (_, pseudo, decls) => {
    nested.push(`[data-bx="${id}"]${pseudo}{${fixFonts(decls)}}`);
    return "";
  });
  return `[data-bx="${id}"]{${fixFonts(base)}}` + nested.join("");
}

const boxRegistry = new WeakMap();
function destroyBox(box) {
  const rec = boxRegistry.get(box);
  if (!rec) return false;
  rec.el.remove();
  const sheets = document.adoptedStyleSheets;
  const at = sheets.indexOf(rec.sheet);
  if (at >= 0) document.adoptedStyleSheets = [...sheets.slice(0, at), ...sheets.slice(at + 1)];
  boxRegistry.delete(box);
  return true;
}

function makeBox(spec) {
  const id = ++seq;
  const el = document.createElement(spec.textInput ? "input" : "div");
  el.dataset.bx = String(id);
  if (spec.textInput) {
    el.type = "text";
    el.spellcheck = false;
    el.autocomplete = "off";
    el.autocapitalize = "off";
  }
  const sheet = new CSSStyleSheet();
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  el.addEventListener("click", () => pendingPress.add(el));
  if (spec.press) el.style.cursor = "pointer";
  stage.appendChild(el);
  let lastCss = "";
  const box = {
    set style(css) { if (css !== lastCss) { lastCss = css; sheet.replaceSync(compile(id, css)); } },
    get style() { return lastCss; },
    get text() { return spec.textInput ? el.value : el.textContent; },
    set text(value) { if (spec.textInput) el.value = value; else el.textContent = value; },
  };
  for (const key of Object.keys(spec)) if (!["style", "text", "press", "textInput"].includes(key)) box[key] = spec[key];
  box.press = { get pressed() { return pressed.has(el); }, get held() { return heldEls.has(el); }, get released() { return releasedEls.has(el); } };
  if (spec.textInput) box.textInput = { get focused() { return document.activeElement === el; } };
  if (spec.text !== undefined) box.text = spec.text;
  if (spec.style !== undefined) box.style = spec.style;
  boxRegistry.set(box, { el, sheet });
  return box;
}

const KB_FIELDS = ["a","b","c","d","e","f","g","h","i","j","k","l","m","n","o","p","q","r","s","t","u","v","w","x","y","z","back","enter","esc","up","down","left","right","space","shift","period","comma","end","home","flip","ctrl"];
const kbFields = {};
for (const name of KB_FIELDS) kbFields[name] = { pressed: false, held: false };
const pendingKeys = new Set();
function kbThing() {
  return { "lexi/keys": kbFields, lexi: { keys: kbFields } };
}
function kbFieldFor(code) {
  const starts = globalThis.__kbStarts || {};
  for (const name of Object.keys(starts)) {
    const codes = Array.isArray(starts[name]) ? starts[name] : [starts[name]];
    if (codes.includes(code)) return kbFields[name] || null;
  }
  return null;
}

globalThis.spawn = (spec) => {
  if ("style" in spec) return makeBox(spec);
  const kind = Object.keys(spec).find((k) => k !== "player") || Object.keys(spec)[0];
  if (kind === "lexi/keys") return kbThing();
  return globalThis.__sharedSpawn(spec);
};
globalThis.on = (name, fn) => {
  if (name !== "frame") return () => {};
  callbacks.push(fn);
  return () => { const at = callbacks.indexOf(fn); if (at >= 0) callbacks.splice(at, 1); };
};
globalThis.canvas = canvas;
globalThis.pointer = pointer;
globalThis.files = {
  bytes: async (path) => {
    const r = await fetch(String(path).replace(/^cdn\//, "assets/"));
    if (!r.ok) throw new Error("files " + path + " " + r.status);
    return new Uint8Array(await r.arrayBuffer());
  },
};
globalThis.page = { moment: () => {} };
globalThis.open = () => null;
globalThis.destroy = (x) => { if (destroyBox(x)) return true; if (globalThis.__sharedDestroy) return globalThis.__sharedDestroy(x); return false; };

function syncPointers(e) {
  const entry = pointersMap.get(e.pointerId) || { id: e.pointerId, x: e.clientX, y: e.clientY, down: false, buttons: 0 };
  entry.x = e.clientX; entry.y = e.clientY; entry.buttons = e.buttons;
  pointersMap.set(e.pointerId, entry);
  pointer.pointers.length = 0;
  for (const p of pointersMap.values()) pointer.pointers.push(p);
  return entry;
}
function elAt(e) {
  const el = document.elementFromPoint(e.clientX, e.clientY);
  return el && stage.contains(el) ? el : null;
}

function frame(now) {
  const t = now / 1000;
  const dt = lastFrame === null ? 0 : t - lastFrame;
  lastFrame = t;
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  canvas.safeArea = [0, 0, innerWidth, innerHeight];
  for (const el of pendingPress) pressed.add(el);
  pendingPress.clear();
  for (const f of pendingKeys) f.pressed = true;
  pointer.down = physicalDown || showDown;
  showDown = false;
  for (const fn of [...callbacks]) fn(t, dt);
  pressed.clear();
  releasedEls.clear();
  for (const name of Object.keys(kbFields)) kbFields[name].pressed = false;
  pendingKeys.clear();
  pointer.dx = 0;
  pointer.dy = 0;
  pointer.wheel = 0;
  requestAnimationFrame(frame);
}

addEventListener("pointermove", (e) => {
  pointer.dx += e.clientX - pointer.x;
  pointer.dy += e.clientY - pointer.y;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.touch = e.pointerType === "touch";
  pointer.buttons = e.buttons;
  syncPointers(e);
});
addEventListener("pointerdown", (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.buttons = e.buttons;
  pointer.touch = e.pointerType === "touch";
  physicalDown = true;
  showDown = true;
  syncPointers(e).down = true;
  const el = elAt(e);
  if (el) heldEls.add(el);
});
addEventListener("pointerup", (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.buttons = e.buttons;
  physicalDown = false;
  syncPointers(e).down = false;
  const el = elAt(e);
  if (el) releasedEls.add(el);
  heldEls.clear();
});
addEventListener("pointercancel", (e) => { physicalDown = false; const p = pointersMap.get(e.pointerId); if (p) p.down = false; heldEls.clear(); });
addEventListener("wheel", (e) => { pointer.wheel += Math.sign(e.deltaY || e.deltaX) || 0; e.preventDefault(); }, { passive: false });
addEventListener("keydown", (e) => {
  const f = kbFieldFor(e.code);
  if (!f) return;
  f.held = true;
  if (!e.repeat) pendingKeys.add(f);
  if (e.code === "Space" || e.code === "Backspace") e.preventDefault();
});
addEventListener("keyup", (e) => { const f = kbFieldFor(e.code); if (f) f.held = false; });
addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("blur", () => { physicalDown = false; heldEls.clear(); for (const name of Object.keys(kbFields)) kbFields[name].held = false; });
requestAnimationFrame(frame);
