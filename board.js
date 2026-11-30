// Boards, links, backups and the run through a board. No page code in here, so it can be tested on its own.
// A board: { id, name, steps: [{ p: picture, n?: own words, t?: timer seconds }] }
// A run:   { board, steps (a copy, so today's changes don't change the board), at, day, touched }
import { PICTURES, isOwn } from './pictures.js?v=2';

export const MAX_STEPS = 10, MAX_BOARDS = 40, TIMES = [0, 60, 120, 180, 300, 600, 900, 1200, 1800];
export const newId = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const builtIn = k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(PICTURES, k);
export const PACKS = {
  firstthen: ['First, then', ['tidy', 'play']],
  morning: ['Morning', ['wake', 'toilet', 'dress', 'breakfast', 'teeth', 'shoes', 'bag']],
  bedtime: ['Bedtime', ['bath', 'pajamas', 'teeth', 'toilet', 'book', 'lights', 'bed']],
  toilet: ['Toilet', ['toilet', 'wipe', 'flush', 'pants', 'hands', 'towel']],
  hands: ['Wash hands', ['hands', 'soap', 'hands', 'towel']],
  out: ['Going out', ['toilet', 'socks', 'shoes', 'coat', 'car']],
  meal: ['Meal time', ['hands', 'meal', 'drink', 'tidy', 'play']],
  school: ['School day', ['bag', 'bus', 'circle', 'work', 'lunch', 'playground', 'bus', 'home']],
  work: ['Work, then a break', ['work', 'work', 'rest', 'work', 'play']],
  dentist: ['Dentist', ['car', 'wait', 'dentist', 'finished', 'home']],
  haircut: ['Haircut', ['car', 'wait', 'haircut', 'finished', 'home']],
};
export const fromPack = k => ({ id: newId(), name: PACKS[k][0], steps: PACKS[k][1].map(p => ({ p })) });

export const clean = (t, max) => typeof t === 'string' ? t.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';
// Anything read from storage, a link or a file comes through here.
export function cleanStep(o) {
  if (!o || typeof o !== 'object' || !(builtIn(o.p) || isOwn(o.p))) return null;
  const s = { p: o.p }, n = clean(o.n, 24);
  if (n) s.n = n;
  if (TIMES.includes(o.t) && o.t) s.t = o.t;
  if (builtIn(o.was) || isOwn(o.was)) s.was = o.was;
  return s;
}
export function cleanBoard(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.steps)) return null;
  const steps = o.steps.slice(0, MAX_STEPS).map(cleanStep).filter(Boolean).map(({ was, ...s }) => s);
  if (!steps.length) return null;
  return { id: /^b[a-z0-9]{4,30}$/.test(o.id) ? o.id : newId(), name: clean(o.name, 40) || 'Board', steps };
}
export function cleanBoards(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).slice(0, MAX_BOARDS).map(cleanBoard).filter(b => b && !seen.has(b.id) && seen.add(b.id));
}

// Links carry built-in pictures, timers and nothing else: no names, no words, no photos.
export function toLink(board) {
  return 's=' + board.steps.map(s => (isOwn(s.p) ? 'choose' : s.p) + (s.t ? '-' + s.t : '')).join('.');
}
export function fromLink(hash) {
  const raw = new URLSearchParams(hash).get('s');
  if (!raw) return null;
  const steps = raw.split('.').slice(0, MAX_STEPS).map(x => { const [p, t] = x.split('-'); return isOwn(p) ? null : cleanStep({ p, t: Number(t) || 0 }); }).filter(Boolean);
  return steps.length ? { id: newId(), name: 'Shared board', steps } : null;
}
export const sameSteps = (a, b) => a.length === b.length && a.every((s, i) => s.p === b[i].p && (s.t || 0) === (b[i].t || 0));

// ---------- The run ----------
export const dayOf = ms => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const startRun = (board, now = Date.now()) => ({ board: board.id, steps: board.steps.map(s => ({ ...s })), at: 0, day: dayOf(now), touched: now });
export const isDone = r => r.at >= r.steps.length;
const touch = (r, now) => { r.touched = now; return r; };
export function finishStep(r, now = Date.now()) { if (isDone(r)) return false; r.at++; touch(r, now); return true; }
export function undoStep(r, now = Date.now()) { if (!r.at) return false; r.at--; touch(r, now); return true; }
// Today only: something later is swapped (and shows what it was), taken out, or added.
export function swapStep(r, i, p) {
  if (i < r.at || !r.steps[i] || !(builtIn(p) || isOwn(p)) || r.steps[i].p === p) return false;
  const was = r.steps[i].was || r.steps[i].p;
  r.steps[i] = was === p ? { p } : { p, was };
  return true;
}
export function dropStep(r, i) { if (i < r.at || !r.steps[i] || r.steps.length < 2) return false; r.steps.splice(i, 1); return true; }
export function addStep(r, p) { if (isDone(r) || r.steps.length >= MAX_STEPS || !(builtIn(p) || isOwn(p))) return false; r.steps.push({ p }); return true; }
// Picks up after a reload. A run from an earlier day that has been left alone for six hours starts again.
export function cleanRun(o, boards, now = Date.now()) {
  const b = boards.find(x => x.id === o?.board);
  if (!b || !Array.isArray(o.steps) || !Number.isInteger(o.at) || o.at < 0) return null;
  const steps = o.steps.slice(0, MAX_STEPS).map(cleanStep);
  if (!steps.length || steps.includes(null) || o.at > steps.length) return null;
  if (!Number.isFinite(o.touched) || o.touched > now + 60000 || (o.day !== dayOf(now) && now - o.touched > 6 * 3600e3)) return startRun(b, now);
  return { board: b.id, steps, at: o.at, day: String(o.day), touched: o.touched };
}

// ---------- Backup file ----------
export const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,600000}$/;
export const toBackup = (boards, photos) => JSON.stringify({ app: 'picture-board', version: 1, boards, photos });
export function fromBackup(text) {
  const o = JSON.parse(text);
  if (!o || o.app !== 'picture-board') throw new Error('not a backup');
  const photos = Object.entries(o.photos && typeof o.photos === 'object' ? o.photos : {}).filter(([k, v]) => isOwn(k) && typeof v === 'string' && PHOTO.test(v)).slice(0, 60);
  return { boards: cleanBoards(o.boards), photos };
}
