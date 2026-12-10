import { NostrAuth, RelayPool, DataSession, createFSM, NostrTools, xstate } from "./wireweave.bundle.js";

const NAMESPACE = "iscrabble";
const ROOM = "lobby";
const enc = new TextEncoder();
const dec = new TextDecoder();
const REF_KINDS = new Set(["lexi/net/match", "lexi/net/rack", "lexi/net/bag"]);
const LOCAL_KINDS = new Set(["lexi/define", "lexi/feats/ask", "lexi/feats/milestone", "lexi/feats/score"]);

const auth = new NostrAuth({ nostrTools: NostrTools, storage: localStorage });
if (!auth.loadFromStorage()) auth.generateKey();
const myId = auth.pubkey;
const urlName = (new URLSearchParams(location.search).get("name") || "").trim().replace(/\s+/g, " ").slice(0, 24);
if (urlName) localStorage.setItem("iscrabble.name", urlName);
const myName = urlName || localStorage.getItem("iscrabble.name") || "guest " + myId.slice(0, 4);

const players = new Map();
const playerObjects = new WeakSet();

function playerFor(id, name) {
  let player = players.get(id);
  if (!player) {
    player = { id, name: name || "guest " + id.slice(0, 4), guest: true, owns: [], builds: false };
    players.set(id, player);
    playerObjects.add(player);
  } else if (name) {
    player.name = name;
  }
  return player;
}

const me = playerFor(myId, myName);

const things = new Map();
const mine = new Set();
const dirty = new Set();
const localThings = new Set();
const observed = new WeakMap();
const peers = new Set();
let counter = 0;
let flushing = false;
let defineModule = null;

function observe(value, onChange) {
  if (value === null || typeof value !== "object" || playerObjects.has(value)) return value;
  if (observed.has(value)) return observed.get(value);
  const proxy = new Proxy(value, {
    get: (target, key, receiver) => observe(Reflect.get(target, key, receiver), onChange),
    set: (target, key, next, receiver) => { const ok = Reflect.set(target, key, next, receiver); onChange(); return ok; },
    deleteProperty: (target, key) => { const ok = Reflect.deleteProperty(target, key); onChange(); return ok; },
  });
  observed.set(value, proxy);
  return proxy;
}

function replacer(key, value) {
  if (value && typeof value === "object" && playerObjects.has(value)) return { __pl: value.id, name: value.name };
  return value;
}

function reviver(key, value) {
  if (value && typeof value === "object" && "__pl" in value) return playerFor(value.__pl, value.name);
  return value;
}

const hostOnly = new URLSearchParams(location.search).has("hostonly");
let session = null;

function send(message, to = null) {
  if (!session) return;
  const bytes = enc.encode(JSON.stringify(message, replacer));
  if (to) session.send(to, bytes);
  else session.broadcast(bytes);
}

function wire(thing) {
  return { id: thing.id, kind: thing.kind, owner: thing.owner, ownerName: thing.player?.name, playerId: thing.player?.id, data: thing[thing.kind] };
}

function flush() {
  flushing = false;
  for (const id of dirty) {
    const thing = things.get(id);
    if (thing && mine.has(id)) send({ op: "put", thing: wire(thing) });
  }
  dirty.clear();
}

function touch(thing) {
  if (!mine.has(thing.id)) return;
  dirty.add(thing.id);
  if (!flushing) {
    flushing = true;
    queueMicrotask(flush);
  }
}

function applyPut(message, peer) {
  const incoming = message.thing;
  if (!incoming || incoming.owner === myId) return;
  const isRef = REF_KINDS.has(incoming.kind);
  if (!isRef && incoming.owner !== peer) return;
  const owner = playerFor(incoming.owner, incoming.ownerName);
  const holder = incoming.playerId ? playerFor(incoming.playerId, incoming.ownerName) : owner;
  const data = withDefaults(incoming.kind, incoming.data);
  const existing = things.get(incoming.id);
  if (existing) {
    existing[incoming.kind] = data;
    existing.player = holder;
    if (isRef) existing.owner = peer;
    return;
  }
  const thing = { id: incoming.id, kind: incoming.kind, owner: incoming.owner, player: holder };
  thing[incoming.kind] = data;
  things.set(incoming.id, thing);
}

function applyDel(message, peer) {
  const thing = things.get(message.id);
  if (!thing) return;
  if (!REF_KINDS.has(thing.kind) && thing.owner !== peer) return;
  things.delete(message.id);
  mine.delete(message.id);
  dirty.delete(message.id);
}

function snapshot(peer) {
  for (const id of mine) {
    const thing = things.get(id);
    if (thing) send({ op: "put", thing: wire(thing) }, peer);
  }
}

globalThis.having = (kind) => [...things.values()].filter((thing) => thing.kind === kind);

const DEFAULTS = {
  "lexi/net/seat": () => ({ want: false, since: 0, rating: 1200, games: 0, wins: 0, best: 0, subN: 0, hintsUsed: 0, subK: 0, subC: 0, subI: new Array(7).fill(-1), subL: new Array(7).fill(0) }),
  "lexi/net/match": () => ({ board: new Array(225).fill(0), score: [0, 0], scoreless: 0, turns: 0, over: 0, overAt: 0, result: 0, how: 0, endPts: [0, 0], left: new Array(14).fill(0), bagN: 0, rackN: [0, 0], applied: [0, 0], reject: [0, 0], rejN: [0, 0], turnAt: 0, startAt: 0, goneAt: [0, 0], last: new Array(7).fill(-1), lastN: 0, lastBy: -1, lastScore: 0, mvN: 0, mvBy: new Array(120).fill(0), mvK: new Array(120).fill(0), mvScore: new Array(120).fill(0), mvA: new Array(120).fill(0), mvB: new Array(120).fill(0), mvC: new Array(120).fill(0), mvBingo: new Array(120).fill(0) }),
  "lexi/net/rack": () => ({ mid: 0, tiles: new Array(7).fill(0), n: 0 }),
  "lexi/net/bag": () => ({ mid: 0, tiles: new Array(100).fill(0), n: 0 }),
};
function withDefaults(kind, data) {
  return Object.assign(DEFAULTS[kind] ? DEFAULTS[kind]() : {}, data || {});
}

function kindOf(spec) {
  return Object.keys(spec).find((k) => k !== "player") || Object.keys(spec)[0];
}

function makeThing(id, kind, owner, player, data) {
  const thing = { id, kind, owner, player };
  let current = data;
  Object.defineProperty(thing, kind, {
    enumerable: true,
    get: () => observe(current, () => touch(thing)),
    set: (next) => { current = next; touch(thing); },
  });
  return thing;
}

globalThis.__sharedSpawn = (spec) => {
  const kind = kindOf(spec);
  const given = spec.player && spec.player.id ? playerFor(spec.player.id, spec.player.name) : null;
  let data = Object.assign(DEFAULTS[kind] ? DEFAULTS[kind]() : {}, spec[kind] || {});
  counter += 1;
  if (LOCAL_KINDS.has(kind)) {
    const thing = { id: "local:" + counter.toString(36), kind, owner: myId, player: given || me };
    thing[kind] = data;
    localThings.add(thing);
    if (kind === "lexi/define") {
      data.done = true; data.def = ""; data.error = "";
      queueMicrotask(async () => {
        try {
          defineModule = defineModule || (await import("../lexi/define.js"));
          defineModule.step?.(thing);
        } catch (e) {}
      });
    }
    return thing;
  }
  const id = myId + ":" + counter.toString(36) + ":" + Date.now().toString(36);
  const player = given || (kind === "lexi/net/seat" ? me : undefined);
  const thing = makeThing(id, kind, myId, player, data);
  things.set(id, thing);
  mine.add(id);
  touch(thing);
  return thing;
};

globalThis.__sharedDestroy = (thing) => {
  if (!thing) return false;
  if (localThings.has(thing)) { localThings.delete(thing); return true; }
  if (REF_KINDS.has(thing.kind)) {
    if (!things.has(thing.id)) return false;
    things.delete(thing.id);
    mine.delete(thing.id);
    dirty.delete(thing.id);
    send({ op: "del", id: thing.id });
    return true;
  }
  if (thing.owner !== myId || !mine.has(thing.id)) return false;
  mine.delete(thing.id);
  things.delete(thing.id);
  dirty.delete(thing.id);
  send({ op: "del", id: thing.id });
  return true;
};

let wasDuty = false;
globalThis.__refereeDuty = () => {
  const ids = [myId, ...peers].sort();
  const duty = ids[0] === myId;
  if (duty && !wasDuty) {
    for (const thing of things.values()) {
      if (REF_KINDS.has(thing.kind)) {
        mine.add(thing.id);
        thing.owner = myId;
        thing[thing.kind] = withDefaults(thing.kind, thing[thing.kind]);
        touch(thing);
      }
    }
  }
  wasDuty = duty;
  return duty;
};

globalThis.storage = {
  read: (key) => Promise.resolve(localStorage.getItem("iscrabble." + key)),
  write: (key, value) => { localStorage.setItem("iscrabble." + key, value); return Promise.resolve(); },
};
globalThis.me = me;
globalThis.room = { name: ROOM, maxPlayers: 0 };
globalThis.time = { get now() { return Date.now() / 1000; }, scale: 1 };

const pool = new RelayPool({ verifyEvent: NostrTools.verifyEvent, storage: localStorage });
pool.connect();
session = new DataSession({ fsm: createFSM(xstate), xstate, relayPool: pool, auth, namespace: NAMESPACE, iceServers: hostOnly ? [] : null });

session.addEventListener("peer-open", (e) => { peers.add(e.detail.peerPubkey); snapshot(e.detail.peerPubkey); });
session.addEventListener("data", (e) => {
  const peer = e.detail.peerPubkey;
  const message = JSON.parse(dec.decode(new Uint8Array(e.detail.data)), reviver);
  if (message.op === "put") applyPut(message, peer);
  else if (message.op === "del") applyDel(message, peer);
});
session.addEventListener("peer-close", (e) => {
  const peer = e.detail.peerPubkey;
  peers.delete(peer);
  for (const [id, thing] of things) {
    if (thing.owner === peer && !REF_KINDS.has(thing.kind)) {
      things.delete(id);
      mine.delete(id);
      dirty.delete(id);
    }
  }
});

globalThis.__net = { session, things, mine, pool, auth, peers };
function seatUp() {
  let have = false;
  for (const s of things.values()) if (s.kind === "lexi/net/seat" && s.owner === myId) have = true;
  if (!have) globalThis.__sharedSpawn({ player: me, "lexi/net/seat": { rating: 1200 } });
}
session.connect(ROOM, { displayName: myName }).then(seatUp).catch((e) => console.log("connect failed", e?.message));
setTimeout(seatUp, 4000);
