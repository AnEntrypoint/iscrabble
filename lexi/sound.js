const MUSIC_FILE = "cdn/value.1c9ce1339f400b4042a7f5c9aa965b3894bc737be6db16bdf1f909d9222e9324.mp3";
let ctx = null, master = null, sfxBus = null, musicBus = null, muted = false;
let musicBuf = null, musicLoading = null;
const ST = { wantMusic: false, musicSrc: null, sfxOn: true, volume: 0.8, unlocked: false };
const masterLevel = () => muted ? 0 : ST.volume;
const SFX_LEVEL = 0.32, MUSIC_LEVEL = 0.16;
function audio() {
  if (ctx)
    return ctx;
  try {
    ctx = new AudioContext({ latencyHint: "interactive" });
  } catch (e) {
    return null;
  }
  master = ctx.createGain();
  master.gain.value = masterLevel();
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 6200;
  tone.Q.value = 0.5;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 4;
  comp.attack.value = 0.003;
  comp.release.value = 0.15;
  sfxBus = ctx.createGain();
  sfxBus.gain.value = SFX_LEVEL;
  musicBus = ctx.createGain();
  musicBus.gain.value = 0;
  sfxBus.connect(tone);
  tone.connect(comp);
  musicBus.connect(comp);
  comp.connect(master);
  master.connect(ctx.destination);
  return ctx;
}
export function unlock() {
  if (ST.unlocked && ctx && ctx.state === "running")
    return;
  const c = audio();
  if (c && c.state !== "running")
    c.resume().catch(() => {});
  if (ST.wantMusic)
    startMusic();
}
let retryAt = 0;
try {
  on("frame", (now) => {
    if ((pointer.down || pointer.touch && pointers?.length) && (!ctx || ctx.state !== "running"))
      unlock();
    if (ctx && ctx.state === "running")
      ST.unlocked = true;
    if (ST.wantMusic && !ST.musicSrc && !musicLoading && ctx && ctx.state === "running" && now > retryAt) {
      retryAt = now + 4;
      startMusic();
    }
  });
} catch (e) {}
function bleep(t, f, d, g = 0.5, f2 = f, type = "sine") {
  const o = ctx.createOscillator(), e = ctx.createGain(), lp = ctx.createBiquadFilter();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2 !== f)
    o.frequency.exponentialRampToValueAtTime(f2, t + d);
  lp.type = "lowpass";
  lp.frequency.value = Math.min(9000, f * 3.2);
  lp.Q.value = 0.7;
  e.gain.setValueAtTime(0.0001, t);
  e.gain.linearRampToValueAtTime(g, t + 0.004);
  e.gain.setValueAtTime(g, t + Math.max(0.005, d - 0.012));
  e.gain.linearRampToValueAtTime(0.0001, t + d);
  o.connect(lp);
  lp.connect(e);
  e.connect(sfxBus);
  o.start(t);
  o.stop(t + d + 0.02);
}
function buzz(t, d, g = 0.55, pulses = 2) {
  const each = d / pulses;
  for (let p = 0;p < pulses; p++) {
    const s = t + p * each, len = each * 0.72;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), e = ctx.createGain(), am = ctx.createGain(), lfo = ctx.createOscillator(), bp = ctx.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(118, s);
    o.frequency.linearRampToValueAtTime(104, s + len);
    o2.type = "square";
    o2.frequency.setValueAtTime(237, s);
    lfo.type = "square";
    lfo.frequency.value = 31;
    const depth = ctx.createGain();
    depth.gain.value = 0.35;
    am.gain.value = 0.65;
    lfo.connect(depth);
    depth.connect(am.gain);
    bp.type = "bandpass";
    bp.frequency.value = 420;
    bp.Q.value = 0.9;
    const mix2 = ctx.createGain();
    mix2.gain.value = 0.25;
    o.connect(am);
    o2.connect(mix2);
    mix2.connect(am);
    am.connect(bp);
    bp.connect(e);
    e.connect(sfxBus);
    e.gain.setValueAtTime(0.0001, s);
    e.gain.linearRampToValueAtTime(g, s + 0.015);
    e.gain.setValueAtTime(g, s + len - 0.03);
    e.gain.linearRampToValueAtTime(0.0001, s + len);
    for (const x of [o, o2, lfo]) {
      x.start(s);
      x.stop(s + len + 0.03);
    }
  }
}
let noise = null;
function click(t, g = 0.35, f = 3200) {
  if (!noise) {
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0;i < d.length; i++)
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.006));
  }
  const s = ctx.createBufferSource(), e = ctx.createGain(), bp = ctx.createBiquadFilter();
  s.buffer = noise;
  bp.type = "bandpass";
  bp.frequency.value = f;
  bp.Q.value = 1.4;
  e.gain.value = g;
  s.connect(bp);
  bp.connect(e);
  e.connect(sfxBus);
  s.start(t);
}
const semi = (base, k) => base * Math.pow(2, k / 12);
let wnoise = null;
function wood(t, f, g = 0.4, q = 6, decay = 0.05) {
  if (!wnoise) {
    wnoise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
    const d = wnoise.getChannelData(0);
    for (let i = 0;i < d.length; i++)
      d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), e = ctx.createGain();
  s.buffer = wnoise;
  bp.type = "bandpass";
  bp.frequency.value = f;
  bp.Q.value = q;
  e.gain.setValueAtTime(0.0001, t);
  e.gain.linearRampToValueAtTime(g, t + 0.002);
  e.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  s.connect(bp);
  bp.connect(e);
  e.connect(sfxBus);
  s.start(t);
  s.stop(t + decay + 0.02);
}
function thud(t, f, g = 0.4, d = 0.09, f2 = f * 0.55) {
  const o = ctx.createOscillator(), e = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + d);
  e.gain.setValueAtTime(0.0001, t);
  e.gain.linearRampToValueAtTime(g, t + 0.003);
  e.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(e);
  e.connect(sfxBus);
  o.start(t);
  o.stop(t + d + 0.02);
}
function slide(t, d, g, fa, fb) {
  if (!wnoise)
    wood(t, 1000, 0.0001);
  const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), e = ctx.createGain();
  s.buffer = wnoise;
  s.loop = true;
  bp.type = "bandpass";
  bp.Q.value = 1.6;
  bp.frequency.setValueAtTime(fa, t);
  bp.frequency.exponentialRampToValueAtTime(fb, t + d);
  e.gain.setValueAtTime(0.0001, t);
  e.gain.linearRampToValueAtTime(g, t + d * 0.3);
  e.gain.linearRampToValueAtTime(0.0001, t + d);
  s.connect(bp);
  bp.connect(e);
  e.connect(sfxBus);
  s.start(t);
  s.stop(t + d + 0.02);
}
function bell(t, f, d = 0.4, g = 0.25) {
  bleep(t, f, d, g, f, "sine");
  bleep(t, f * 2, d * 0.6, g * 0.25, f * 2, "sine");
  const o = ctx.createOscillator(), e = ctx.createGain();
  o.type = "triangle";
  o.frequency.value = f;
  e.gain.setValueAtTime(g * 0.5, t);
  e.gain.exponentialRampToValueAtTime(0.0001, t + d * 1.6);
  o.connect(e);
  e.connect(sfxBus);
  o.start(t);
  o.stop(t + d * 1.6 + 0.02);
}
const A = 880;
const SOUNDS = {
  tap(t) {
    click(t, 0.3, 3600);
    bleep(t, A * 1.5, 0.025, 0.22);
  },
  menu(t) {
    click(t, 0.25, 2800);
    bleep(t, A, 0.04, 0.28);
    bleep(t + 0.055, semi(A, 7), 0.05, 0.24);
  },
  pick(t) {
    wood(t, 1150, 0.32, 7, 0.045);
    thud(t, 320, 0.12, 0.04);
  },
  drop(t) {
    thud(t, 170, 0.5, 0.11, 80);
    wood(t, 820, 0.5, 5, 0.07);
    click(t + 0.002, 0.22, 4200);
  },
  place(t) {
    SOUNDS.drop(t);
  },
  back(t) {
    slide(t, 0.14, 0.18, 2400, 900);
    wood(t + 0.12, 980, 0.22, 7, 0.04);
  },
  shuffle(t) {
    for (let i = 0;i < 7; i++) {
      const s = t + i * 0.034 + i % 3 * 0.006;
      wood(s, [900, 1250, 1050, 1400, 980, 1180, 1320][i], 0.2, 8, 0.035);
    }
    slide(t, 0.26, 0.08, 1800, 1200);
  },
  valid(t) {
    bleep(t, semi(A, 7), 0.05, 0.22, semi(A, 7), "triangle");
    bleep(t + 0.06, semi(A, 12), 0.07, 0.24, semi(A, 12), "triangle");
  },
  invalid(t) {
    bleep(t, 196, 0.13, 0.26, 190, "triangle");
    bleep(t + 0.15, 147, 0.2, 0.28, 140, "triangle");
    thud(t, 110, 0.18, 0.1);
  },
  score(t, n = 10) {
    const steps = Math.max(2, Math.min(8, Math.round(2 + Math.log2(1 + n) * 1.1)));
    const top = Math.min(19, 2 + n * 0.35);
    for (let i = 0;i < steps; i++)
      bleep(t + i * 0.062, semi(A, top * i / (steps - 1)), i === steps - 1 ? 0.14 : 0.045, i === steps - 1 ? 0.3 : 0.24);
  },
  bingo(t) {
    const run = [0, 4, 7, 12, 16, 19, 24];
    run.forEach((k, i) => bleep(t + i * 0.065, semi(523.25, k), 0.09, 0.2, semi(523.25, k), "triangle"));
    const c = t + run.length * 0.065;
    [12, 16, 19, 24].forEach((k, i) => bell(c + i * 0.012, semi(523.25, k), 0.7, 0.13));
    click(c, 0.15, 5200);
  },
  play(t) {
    [0, 4, 7].forEach((k, i) => bell(t + i * 0.075, semi(784, k), i === 2 ? 0.45 : 0.18, 0.2));
  },
  radar(t) {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(660, t);
    o.frequency.exponentialRampToValueAtTime(1980, t + 0.55);
    e.gain.setValueAtTime(0.0001, t);
    e.gain.linearRampToValueAtTime(0.12, t + 0.12);
    e.gain.linearRampToValueAtTime(0.0001, t + 0.6);
    o.connect(e);
    e.connect(sfxBus);
    o.start(t);
    o.stop(t + 0.62);
    for (let i = 0;i < 8; i++)
      bleep(t + 0.05 + i * 0.06, semi(1568, i * 2 + i % 2 * 5), 0.05, 0.07, semi(1568, i * 2 + i % 2 * 5), "sine");
    slide(t, 0.55, 0.05, 3000, 7000);
  },
  star(t, n = 1) {
    const k = Math.max(1, Math.min(5, Math.round(n) || 1)), steps = [0, 4, 7, 12, 16];
    for (let i = 0;i < k; i++)
      bell(t + i * 0.13, semi(1046.5, steps[i]), i === k - 1 ? 0.4 : 0.16, 0.17);
  },
  confirm(t) {
    click(t, 0.18, 3000);
    bleep(t, 1320, 0.025, 0.12, 1320, "sine");
    click(t + 0.07, 0.16, 3600);
    bleep(t + 0.07, 1760, 0.03, 0.12, 1760, "sine");
  },
  type(t) {
    click(t, 0.14, 4400);
    wood(t, 1900, 0.08, 9, 0.02);
  },
  botthink(t) {
    click(t, 0.18, 4200);
    bleep(t, semi(A, -5), 0.02, 0.1, semi(A, -5), "triangle");
    click(t + 0.16, 0.15, 3600);
    bleep(t + 0.16, semi(A, -3), 0.02, 0.09, semi(A, -3), "triangle");
  },
  botplay(t) {
    bleep(t, semi(A, -5), 0.05, 0.24);
    bleep(t + 0.07, semi(A, -1), 0.05, 0.22);
    bleep(t + 0.14, semi(A, 2), 0.09, 0.24);
  },
  botTile(t) {
    wood(t, 900, 0.28, 6, 0.05);
    thud(t, 200, 0.22, 0.07, 110);
  },
  sort(t) {
    for (let i = 0;i < 7; i++)
      wood(t + i * 0.028, 900 + i * 70, 0.18, 8, 0.03);
  },
  firstDraw(t) {
    wood(t, 1050, 0.3, 7, 0.05);
    wood(t + 0.18, 950, 0.3, 7, 0.05);
  },
  undo(t) {
    SOUNDS.back(t);
  },
  turn(t) {
    bleep(t, A, 0.06, 0.26);
    bleep(t + 0.12, A, 0.06, 0.26);
  },
  swap(t) {
    for (let i = 0;i < 4; i++) {
      click(t + i * 0.05, 0.2, 1800 + i * 500);
      bleep(t + i * 0.05, semi(A, i % 2 ? 2 : -3), 0.03, 0.18);
    }
    bleep(t + 0.24, semi(A, 5), 0.06, 0.22);
  },
  win(t) {
    const m = [0, 4, 7, 12, 16, 12, 19, 24];
    m.forEach((k, i) => bleep(t + i * 0.11, semi(A * 0.5, k), i === m.length - 1 ? 0.7 : 0.09, 0.24, semi(A * 0.5, k), "triangle"));
    bleep(t + 0.77, semi(A * 0.5, 16), 0.7, 0.14, semi(A * 0.5, 16), "triangle");
  },
  lose(t) {
    [7, 5, 2, 0].forEach((k, i) => bleep(t + i * 0.16, semi(A * 0.5, k), 0.12, 0.2, semi(A * 0.5, k), "triangle"));
    bleep(t + 0.66, semi(A * 0.5, -5), 0.5, 0.18, semi(A * 0.5, -7), "triangle");
  }
};
const lastAt = {};
export function play(name, n) {
  const f = SOUNDS[name];
  if (!f)
    return;
  const c = audio();
  if (!c)
    return;
  if (c.state !== "running")
    c.resume().catch(() => {});
  if (muted || !ST.sfxOn || ST.volume <= 0)
    return;
  const now = c.currentTime;
  if (DUCK[name])
    duck(DUCK[name]);
  if (lastAt[name] !== undefined && now - lastAt[name] < 0.03)
    return;
  lastAt[name] = now;
  try {
    f(now + 0.005, n);
  } catch (e) {}
}
const DUCK = { bingo: 1.6, win: 2.2, lose: 1.8 };
export function duck(sec = 1.5) {
  if (!ctx || !ST.musicSrc)
    return;
  const t = ctx.currentTime, g = musicBus.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(MUSIC_LEVEL * 0.2, t + 0.12);
  g.setValueAtTime(MUSIC_LEVEL * 0.2, t + sec);
  g.linearRampToValueAtTime(MUSIC_LEVEL, t + sec + 1.2);
}
export function configure(o = {}) {
  if (o.sfx !== undefined)
    ST.sfxOn = !!o.sfx;
  if (o.volume !== undefined && isFinite(o.volume))
    ST.volume = Math.max(0, Math.min(1, +o.volume));
  if (o.music !== undefined && !!o.music !== ST.wantMusic)
    music(!!o.music);
  if (ctx && master) {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(masterLevel(), t + 0.1);
  }
}
async function loadMusic() {
  if (musicBuf)
    return musicBuf;
  return musicLoading ??= (async () => {
    const bytes = await files.bytes(MUSIC_FILE);
    const ab = bytes.buffer ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : bytes;
    musicBuf = await ctx.decodeAudioData(ab);
    return musicBuf;
  })().catch(() => {
    musicLoading = null;
    return null;
  });
}
async function startMusic() {
  const c = audio();
  if (!c || ST.musicSrc)
    return;
  const buf = await loadMusic();
  if (!buf || ST.musicSrc || !ST.wantMusic)
    return;
  ST.musicSrc = c.createBufferSource();
  ST.musicSrc.buffer = buf;
  ST.musicSrc.loop = true;
  const d = buf.getChannelData(0);
  let a = 0, b = d.length - 1;
  while (a < 8192 && Math.abs(d[a]) < 0.0001)
    a++;
  while (b > d.length - 8192 && Math.abs(d[b]) < 0.0001)
    b--;
  ST.musicSrc.loopStart = a / buf.sampleRate;
  ST.musicSrc.loopEnd = (b + 1) / buf.sampleRate;
  ST.musicSrc.connect(musicBus);
  ST.musicSrc.start(0, ST.musicSrc.loopStart);
  const t = c.currentTime;
  musicBus.gain.cancelScheduledValues(t);
  musicBus.gain.setValueAtTime(musicBus.gain.value, t);
  musicBus.gain.linearRampToValueAtTime(MUSIC_LEVEL, t + 3);
}
export function music(on) {
  ST.wantMusic = !!on;
  const c = audio();
  if (!c)
    return;
  if (ST.wantMusic) {
    if (c.state !== "running")
      c.resume().catch(() => {});
    startMusic();
  } else if (ST.musicSrc) {
    const s = ST.musicSrc, t = c.currentTime;
    ST.musicSrc = null;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setValueAtTime(musicBus.gain.value, t);
    musicBus.gain.linearRampToValueAtTime(0, t + 1.2);
    try {
      s.stop(t + 1.3);
    } catch (e) {}
  }
}
export function setMuted(b) {
  muted = !!b;
  const c = audio();
  if (!c)
    return;
  const t = c.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(masterLevel(), t + 0.15);
}
export const isMuted = () => muted;
export const settings = () => ({ sfx: ST.sfxOn, music: ST.wantMusic, volume: ST.volume, muted, running: !!ctx && ctx.state === "running", playing: !!ST.musicSrc });
export const NAMES = Object.keys(SOUNDS);
