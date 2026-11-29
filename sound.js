// All sound is made on the device. Each function schedules notes at a time on the audio clock and returns the
// pieces, so a timer that is paused or stopped can take them back. Nothing starts suddenly (15 ms or slower).
// LEVEL evens out how loud each sound is heard; tools/measure.mjs measures it, and fails if one drifts.

// One output per audio context: a gentle top-end cut, a little room, and a limit that nothing gets past.
const outs = new WeakMap();
export function out(c) {
  if (outs.has(c)) return outs.get(c);
  const input = c.createGain(), soft = c.createBiquadFilter(), room = c.createConvolver(), wet = c.createGain(), limit = c.createWaveShaper(), n = Math.floor(c.sampleRate * 0.32);
  const ir = c.createBuffer(1, n, c.sampleRate), d = ir.getChannelData(0);
  let seed = 7;   // the same room every time
  for (let i = 0, lp = 0; i < n; i++) { seed = (seed * 16807) % 2147483647; lp += ((seed / 1073741823.5 - 1) - lp) * 0.35; d[i] = lp * Math.pow(1 - i / n, 3) * Math.min(1, i / (c.sampleRate * 0.004)); }
  room.normalize = false; room.buffer = ir; wet.gain.value = 0.009;
  soft.type = 'lowpass'; soft.frequency.value = 5200; soft.Q.value = -3;
  // Straight up to 0.08, then bends, and never passes 0.1 (which is VOLUME.normal in app.js).
  const N = 4097, curve = new Float32Array(N), knee = 0.08, top = 0.1;
  for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * 2 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < knee ? a : knee + (top - knee) * Math.tanh((a - knee) / (top - knee))); }
  limit.curve = curve;
  input.connect(soft); soft.connect(limit); soft.connect(room).connect(wet).connect(limit); limit.connect(c.destination);
  outs.set(c, input);
  return input;
}

// Fades out whatever is sounding on this context, without a click. What comes next gets a fresh output.
export function hush(c) {
  const old = outs.get(c); if (!old) return;
  outs.delete(c);
  old.gain.setTargetAtTime(0, c.currentTime, 0.02);
  setTimeout(() => old.disconnect(), 400);
}

// ---------- Notes ----------
const partial = (c, to, t, f, vol, rise, fall, type = 'sine') => {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.setTargetAtTime(0, t + rise, fall / 3);
  o.connect(g).connect(to); o.start(t); o.stop(t + rise + fall * 1.9);
  return o;
};
// A wooden bar, like a soft marimba.
const wood = (c, t, f, vol, long = 0.5) => [partial(c, out(c), t, f, vol, 0.016, long), partial(c, out(c), t, f * 2, vol * 0.16, 0.016, long * 0.5), partial(c, out(c), t, f * 3.93, vol * 0.1, 0.016, 0.1)];
// A small bell that swells and fades.
const bell = (c, t, f, vol, long = 1.3) => [partial(c, out(c), t, f, vol, 0.06, long), partial(c, out(c), t, f * 2, vol * 0.28, 0.05, long * 0.7), partial(c, out(c), t, f * 3, vol * 0.1, 0.04, long * 0.4), partial(c, out(c), t, f * 1.003, vol * 0.3, 0.06, long)];

// ---------- Animal voices ----------
// A voice is a buzz shaped by two or three mouth resonances that move, plus an optional flutter and wobble.
// p: pitch in Hz along the sound. m: mouth positions along the sound, each [resonance 1, resonance 2, openness 0 to 1].
function voice(c, t0, o, vol) {
  const t = t0 + (o.at || 0), end = t + o.len, src = c.createOscillator(), amp = c.createGain(), all = [src];
  src.type = o.type || 'sawtooth';
  src.frequency.setValueAtTime(o.p[0], t);
  o.p.slice(1).forEach((f, i, r) => src.frequency.exponentialRampToValueAtTime(f, t + o.len * (i + 1) / r.length));
  const lfo = (hz, depth, target) => { const l = c.createOscillator(), g = c.createGain(); l.frequency.value = hz; g.gain.value = depth; l.connect(g).connect(target); all.push(l); };
  if (o.wobble) lfo(o.wobble[0], o.wobble[1], src.frequency);
  const flut = c.createGain();
  if (o.flutter) { flut.gain.value = 1 - o.flutter[1] / 2; lfo(o.flutter[0], o.flutter[1] / 2, flut.gain); }
  const at = i => t + o.len * i / (o.m.length - 1 || 1);
  [0, 1].forEach(k => {
    const f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'bandpass'; f.Q.value = k ? 4.5 : 3; g.gain.value = k ? 0.75 : 1;
    f.frequency.setValueAtTime(o.m[0][k], t); o.m.slice(1).forEach((m, i) => f.frequency.exponentialRampToValueAtTime(m[k], at(i + 1)));
    src.connect(f).connect(g).connect(flut);
  });
  if (o.body) { const g = c.createGain(), l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.body[0]; g.gain.value = o.body[1]; src.connect(l).connect(g).connect(flut); }
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(vol * o.m[0][2], t + Math.min(0.03, o.len / 4));
  o.m.slice(1).forEach((m, i) => { if (at(i + 1) < end - 0.05) amp.gain.linearRampToValueAtTime(vol * m[2], at(i + 1)); });
  amp.gain.setTargetAtTime(0, end - 0.05, 0.022);
  flut.connect(amp).connect(out(c));
  for (const n of all) { n.start(t); n.stop(end + 0.12); }
  return all;
}
// A bubble: a round note that slides up and is gone.
function bubble(c, t, f, vol) {
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.11);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.setTargetAtTime(0, t + 0.05, 0.028);
  o.connect(g).connect(out(c)); o.start(t); o.stop(t + 0.25);
  return [o];
}
// ---------- Recordings ----------
// The frog, cat and penguin are real ones (CC0; sources in sounds/SOURCES.md). If a file hasn't loaded,
// the made-up voice is used.
const FILES = { frog: 'sounds/frog.wav', cat: 'sounds/cat.wav', penguin: 'sounds/penguin.wav' }, wavs = {}, buffers = new WeakMap();
export const loadRecordings = () => Promise.all(Object.entries(FILES).map(async ([k, f]) => {
  try { const r = await fetch(new URL(f, import.meta.url)); if (r.ok) wavs[k] = readWav(await r.arrayBuffer()); } catch { /* the made-up voice */ }
}));
// 16-bit mono WAV. Read by hand, so a sound is ready at once and nothing waits on a decoder.
function readWav(ab) {
  const v = new DataView(ab), tag = p => String.fromCharCode(v.getUint8(p), v.getUint8(p + 1), v.getUint8(p + 2), v.getUint8(p + 3));
  if (tag(0) !== 'RIFF') throw new Error('not a wav');
  let p = 12, rate = 32000;
  while (tag(p) !== 'data') { if (tag(p) === 'fmt ') rate = v.getUint32(p + 12, true); p += 8 + v.getUint32(p + 4, true); }
  const n = v.getUint32(p + 4, true) >> 1, x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = v.getInt16(p + 8 + i * 2, true) / 32768;
  return { rate, x };
}
function recording(c, k, t, vol) {
  if (!buffers.has(c)) buffers.set(c, {});
  const have = buffers.get(c), { rate, x } = wavs[k];
  if (!have[k]) { have[k] = c.createBuffer(1, x.length, rate); have[k].getChannelData(0).set(x); }
  const s = c.createBufferSource(), g = c.createGain();
  s.buffer = have[k]; g.gain.value = vol; s.connect(g).connect(out(c)); s.start(t);
  return [s];
}

const VOICES = {
  // rib-bit
  frog: { len: 0.5, play: (c, t, v) => [
    ...voice(c, t, { len: 0.16, p: [150, 185], m: [[520, 1250, 0.6], [720, 1500, 1]], flutter: [46, 0.5], body: [1500, 0.3] }, v),
    ...voice(c, t, { at: 0.22, len: 0.26, p: [190, 250, 285], m: [[560, 1400, 0.8], [900, 1900, 1], [1000, 2100, 0.7]], flutter: [52, 0.45], body: [1500, 0.3] }, v)] },
  // me-ow: closed, wide, then round
  cat: { len: 0.8, play: (c, t, v) => voice(c, t, { len: 0.78, p: [390, 560, 600, 520, 400], m: [[420, 1100, 0.25], [520, 2200, 0.9], [900, 1700, 1], [700, 1050, 0.8], [430, 800, 0.3]], wobble: [5.5, 7] }, v) },
  // blub, blub, blub
  puffer: { len: 0.6, play: (c, t, v) => [[0, 430], [0.12, 520], [0.26, 470], [0.36, 640]].flatMap(([at, f]) => bubble(c, t + at, f, v)) },
  // two short honks
  penguin: { len: 0.62, play: (c, t, v) => [
    ...voice(c, t, { len: 0.22, p: [300, 390, 350], m: [[560, 1250, 0.6], [900, 1500, 1], [700, 1300, 0.6]], flutter: [27, 0.35] }, v),
    ...voice(c, t, { at: 0.29, len: 0.3, p: [320, 430, 340], m: [[560, 1300, 0.6], [950, 1600, 1], [620, 1200, 0.5]], flutter: [27, 0.35] }, v)] },
  // two small squeaks
  bunny: { len: 0.55, play: (c, t, v) => [
    ...voice(c, t, { type: 'triangle', len: 0.18, p: [620, 900, 760], m: [[700, 1500, 0.6], [950, 1900, 1], [800, 1600, 0.5]], body: [2400, 0.35], wobble: [13, 22] }, v),
    ...voice(c, t, { at: 0.25, len: 0.24, p: [700, 1040, 820], m: [[750, 1600, 0.6], [1050, 2100, 1], [850, 1700, 0.5]], body: [2400, 0.35], wobble: [13, 22] }, v)] },
  // a friendly grumble that ends in a question
  monster: { len: 0.95, play: (c, t, v) => [
    ...voice(c, t, { len: 0.62, p: [112, 98, 135, 165], m: [[420, 900, 0.6], [560, 1050, 1], [640, 1150, 1], [480, 900, 0.5]], flutter: [19, 0.35], body: [1400, 0.3] }, v),
    ...bubble(c, t + 0.72, 520, v * 0.45)] },
};
const LEVEL = { frog: 2.388, cat: 1.097, puffer: 0.621, penguin: 2.065, bunny: 0.615, monster: 1.805, step: 0.949, soft: 0.59, back: 0.99, chime: 0.536, calm: 0.56, cheer: 0.5 };

const REC_LEVEL = { frog: 0.95, cat: 0.95, penguin: 0.845 };
export const noise = (c, key, t, vol) => wavs[key] ? recording(c, key, t, vol * REC_LEVEL[key]) : VOICES[key] ? VOICES[key].play(c, t, vol * LEVEL[key]) : [];
const lasts = key => wavs[key] ? wavs[key].x.length / wavs[key].rate : VOICES[key] ? VOICES[key].len : 0;
// Every step is the next note up, so the board can be heard getting nearer its end. No two notes clash.
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const C5 = 523.25, up = n => C5 * Math.pow(2, n / 12);
export const stepNote = i => SCALE[Math.max(0, Math.min(SCALE.length - 1, i))];
// High notes are heard as louder, so they are played a little softer.
const ease = i => Math.pow(2, -stepNote(i) / 48);
export const step = (c, i, t, vol) => wood(c, t, up(stepNote(i)), vol * LEVEL.step * ease(i));
export const softStep = (c, i, t, vol) => bell(c, t, up(stepNote(i)), vol * LEVEL.soft * Math.sqrt(ease(i)), 0.7);
// Going back: two notes down.
export const back = (c, t, vol) => [...wood(c, t, up(4), vol * LEVEL.back * 0.8, 0.3), ...wood(c, t + 0.13, up(0), vol * LEVEL.back * 0.7, 0.4)];
// The timer: three soft bells.
export const chime = (c, t, vol) => [0, 4, 7].flatMap((n, i) => bell(c, t + i * 0.42, up(n), vol * LEVEL.chime * (1 - i * 0.12)));
// The fun ending: the animal, then a little run up to a settled chord.
export function cheer(c, key, t, vol) {
  const v = vol * LEVEL.cheer, at = t + (lasts(key) ? lasts(key) + 0.05 : 0);
  return [...noise(c, key, t, vol), ...[0, 4, 7, 12].flatMap((n, i) => wood(c, at + i * 0.15, up(n), v, 0.5)),
    ...[0, 7, 12].flatMap(n => bell(c, at + 0.62, up(n), v * 0.33, 1.1))];
}
// The quiet ending: two bells coming home.
export const calm = (c, t, vol) => [...bell(c, t, up(7), vol * LEVEL.calm, 0.9), ...bell(c, t + 0.5, up(0), vol * LEVEL.calm, 1.4)];

export const madeUp = (c, key, t, vol) => VOICES[key].play(c, t, vol * LEVEL[key]);

// Every sound by name, for the measurements.
export const SOUNDS = {
  ...Object.fromEntries(Object.keys(VOICES).map(k => [k, (c, t, v) => noise(c, k, t, v)])),
  'step, first': (c, t, v) => step(c, 0, t, v), 'step, last': (c, t, v) => step(c, 8, t, v),
  'quiet step': (c, t, v) => softStep(c, 2, t, v), 'quiet step, last': (c, t, v) => softStep(c, 8, t, v), 'go back': (c, t, v) => back(c, t, v),
  'timer ends': (c, t, v) => chime(c, t, v), 'fun ending': (c, t, v) => cheer(c, 'frog', t, v), 'quiet ending': (c, t, v) => calm(c, t, v),
};
