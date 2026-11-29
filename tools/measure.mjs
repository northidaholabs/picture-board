// Renders every sound off-line in Chrome and measures it. Needs the server on 5194.
//   node tools/measure.mjs [--check]
import { launch, wait } from './lib.mjs';
const file = process.argv.slice(2).find(a => !a.startsWith('--')) || 'sound.js';
const b = await launch(9484); await b.go('http://127.0.0.1:5194/privacy.html');
const out = await b.run(`(async()=>{
  const m = await import('/${file}?t=' + Date.now()), VOL = .1; if (m.loadRecordings) await m.loadRecordings(); const sr = 44100, keys = ['frog','cat','puffer','penguin','bunny','monster'];
  const jobs = m.SOUNDS ? Object.entries(m.SOUNDS) : [...keys.map(k=>[k,(c,t,v)=>m.noise(c,k,t,v)]), ['step chime',(c,t,v)=>m.chime(c,t,v,[523])], ['end chime',(c,t,v)=>m.chime(c,t,v)], ['cheer frog',(c,t,v)=>m.cheer(c,'frog',t,v)]];
  const rows = [];
  for (const [name, play] of jobs) {
    const render = async pre => { const c = new OfflineAudioContext(1, sr * 4, sr); if (pre) { const G = AudioNode.prototype.connect; } play(c, .1, VOL); return (await c.startRendering()).getChannelData(0); };
    const x = await render();
    let peak = 0, last = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) peak = a; if (a > .0015) last = i; }
    // weighted loudness: K-weighting-like (high-pass 100 Hz, shelf up above 1.5 kHz), loudest 400 ms
    const filt = async (type, f, gain, src) => { const c = new OfflineAudioContext(1, src.length, sr), bf = c.createBuffer(1, src.length, sr); bf.copyToChannel(src, 0); const s = c.createBufferSource(); s.buffer = bf; const q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; q.gain.value = gain; q.Q.value = -3; s.connect(q).connect(c.destination); s.start(); return (await c.startRendering()).getChannelData(0); };
    const loud = y => { let best = 0; const w = sr * .4 | 0; for (let i = 0; i + w < y.length; i += 1000) { let e = 0; for (let j = i; j < i + w; j++) e += y[j] * y[j]; if (e > best) best = e; } return 10 * Math.log10(best / w + 1e-12); };
    const k = await filt('highshelf', 1500, 4, await filt('highpass', 100, 0, x));
    // what a small phone speaker keeps: above about 450 Hz
    const ph = await filt('highpass', 450, 0, await filt('highpass', 450, 0, k));
    const harsh = await filt('highpass', 4000, 0, await filt('highpass', 4000, 0, x));
    // start: time for the 5 ms envelope to go from 10% to 90% of the first 150 ms peak
    const env = []; for (let i = 0; i < sr * .6; i += 44) { let p = 0; for (let j = i; j < i + 220; j++) p = Math.max(p, Math.abs(x[j] || 0)); env.push(p); }
    const top = Math.max(...env.slice(0, 260)), a = env.findIndex(v => v > .1 * top), z = env.findIndex(v => v > .9 * top);
    let click = 0; for (let i = 1; i < x.length; i++) click = Math.max(click, Math.abs(x[i] - x[i - 1]));
    rows.push({ name, len: +((last / sr) - .1).toFixed(2), peak: +peak.toFixed(3), loud: +loud(k).toFixed(1), phoneLoss: +(loud(k) - loud(ph)).toFixed(1), harsh: +(loud(harsh) - loud(x)).toFixed(1), riseMs: z - a, click: +click.toFixed(3) });
  }
  return JSON.stringify(rows);
})()`);
console.table(JSON.parse(out)); const L = JSON.parse(out).map(r => r.loud); console.log('loudness spread', (Math.max(...L) - Math.min(...L)).toFixed(1), 'dB'); 
// With --check: nothing over the limit, all heard within 2.5 dB of the target, no sudden starts, no harsh top end.
const bad = process.argv.includes('--check') ? JSON.parse(out).filter(r => r.peak > .1001 || Math.abs(r.loud + 30) > 2.5 || r.riseMs < 9 || r.harsh > -20 || r.phoneLoss > 5) : [];
console.log(bad.length ? 'FAIL ' + bad.map(r => r.name).join(', ') : 'ok'); b.close(); process.exit(bad.length ? 1 : 0);
