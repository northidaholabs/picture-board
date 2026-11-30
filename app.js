// Picture board: the screens, sound and settings. Boards and runs live in board.js, pictures in pictures.js and art.js.
import * as B from './board.js?v=2';
import { createClock, clockText } from './clock.js?v=2';
import { SHELVES } from './art.js?v=2';
import { PICTURES, loadPhotos, addPhoto, putPhoto, allPhotos, removePhoto, ownKeys, hasPicture, pictureName, pictureSvg, animalArt, ANIMALS, isOwn, MAX_PHOTOS } from './pictures.js?v=2';
import { chime, noise, cheer, step, softStep, back, calm, hush, loadRecordings } from './sound.js?v=2';

const SITE = 'https://board.northidaholabs.com/';   // links copied in an app point here
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if (NATIVE) document.documentElement.classList.add('native');
const plugin = name => (NATIVE && window.Capacitor.Plugins && window.Capacitor.Plugins[name]) || null;
const $ = id => document.getElementById(id);
const child = $('child'), gate = $('gate'), settings = $('settings'), editor = $('editor'), picker = $('picker'), root = document.documentElement;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* works without storage */ } },
};
const read = k => { try { return JSON.parse(store.get(k)); } catch { return null; } };
const say = t => { $('status').textContent = t; };

// ---------- What is kept (on this device only) ----------
const KEY = 'picture-board-settings-v1', BOARDS = 'picture-board-boards-v1', RUN = 'picture-board-run-v1';
const DEFAULTS = { animal: 'frog', rider: true, palette: 'sky', show: 'all', words: true, sound: true, tune: 'fun', volume: 'normal', who: 'child', cheer: true, again: true };
const LOOKS = { fun: { rider: true, tune: 'fun', cheer: true, palette: 'sky' }, quiet: { rider: false, tune: 'chime', cheer: false, palette: 'light' } };
const ENUMS = { animal: ANIMALS, palette: ['light', 'sky', 'warm', 'soft', 'dark'], show: ['all', 'two'], tune: ['fun', 'chime'], volume: ['quiet', 'normal'], who: ['child', 'adult'] };
const BOOLS = ['rider', 'words', 'sound', 'cheer', 'again'];
let s, boards, run, myClock = createClock();
function load() {
  s = { ...DEFAULTS };
  const o = read(KEY);
  if (o && typeof o === 'object') { for (const k in ENUMS) if (ENUMS[k].includes(o[k])) s[k] = o[k]; for (const k of BOOLS) if (typeof o[k] === 'boolean') s[k] = o[k]; }
  boards = B.cleanBoards(read(BOARDS));
  if (!boards.length) boards = [B.fromPack('morning'), B.fromPack('firstthen'), B.fromPack('bedtime')];
  const r = read(RUN);
  run = B.cleanRun(r, boards) || B.startRun(boards[0]);
  myClock.reset();
  if (r && r.timer && r.timerAt === run.at && r.touched === run.touched) myClock.load(r.timer);
}
const saveSettings = () => store.set(KEY, JSON.stringify(s));
const saveBoards = () => store.set(BOARDS, JSON.stringify(boards));
const saveRun = () => store.set(RUN, JSON.stringify({ ...run, timer: myClock.phase === 'ready' ? '' : myClock.save(), timerAt: run.at }));
const board = () => boards.find(b => b.id === run.board) || boards[0];
// A photo that was removed shows as "Choose".
const pic = k => hasPicture(k) ? k : 'choose';
const nameOf = st => st.n || (isOwn(st.p) ? '' : pictureName(pic(st.p)));
const spokenName = st => nameOf(st) || 'Own picture';

// ---------- Sound, made on the device ----------
const VOLUME = { quiet: 0.04, normal: 0.1 };
let ctx = null;
function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!s.sound || !AC) return false;
  ctx = ctx || new AC();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return true;
}
const vol = () => VOLUME[s.volume];
// One sound at a time: the last one fades as the next begins.
function play(fn) { if (!audio()) return; const waiting = armed.length; hush(ctx); fn(ctx.currentTime + 0.03); if (waiting) arm(); }
// A step: the next note up, then (in the fun look) the animal.
const stepSound = () => play(t => { const i = Math.max(0, run.at - 1); if (s.tune === 'fun') { step(ctx, i, t, vol()); noise(ctx, s.animal, t + 0.22, vol()); } else softStep(ctx, i, t, vol()); });
const endSound = () => play(t => s.tune === 'fun' ? cheer(ctx, s.animal, t, vol()) : calm(ctx, t, vol()));
const animalNow = k => play(t => noise(ctx, k, t, vol()));
const sample = () => s.tune === 'fun' ? animalNow(s.animal) : play(t => softStep(ctx, 0, t, vol()));
// The timer's chime is handed to the audio clock ahead of time, so it is on time even if the page is slowed down.
let armed = [];
const disarm = () => { for (const o of armed) { try { o.stop(); o.disconnect(); } catch { /* over already */ } } armed = []; };
function arm() { disarm(); if (myClock.phase === 'running' && audio()) armed = chime(ctx, ctx.currentTime + myClock.left() / 1000, vol()); }

// ---------- Child screen ----------
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ARROW = '<svg class="arrow" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24h30M27 13l11 11-11 11" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STAR = '<svg class="star" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4l14 30 32 4-24 22 7 32-29-16-29 16 7-32L4 38l32-4z"/></svg>';
const card = (st, cls, label) => `<div class="card ${cls}" role="img" aria-label="${esc(`${label}: ${spokenName(st)}${st.was ? `, instead of ${pictureName(pic(st.was))}` : ''}`)}">${label && (cls.includes('lab')) ? `<p class="label">${label}</p>` : ''}<div class="pic">${st.was ? `<div class="was">${pictureSvg(pic(st.was))}</div>` : ''}${pictureSvg(pic(st.p))}</div>${s.words && nameOf(st) ? `<p class="word">${esc(nameOf(st))}</p>` : ''}${cls.includes('now') && st.t ? '<div class="time"><i></i></div>' : ''}</div>`;
let drawnAt = -1;
function render() {
  const done = B.isDone(run), now = run.steps[run.at], next = run.steps[run.at + 1], two = run.steps.length === 2, n = run.steps.length;
  root.dataset.palette = s.palette; child.dataset.motion = reduced.matches ? 'still' : 'move';
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  const stage = $('stage'), lab = two && s.words ? ' lab' : '';
  stage.className = two && !done && run.at === 0 ? 'two' : '';
  stage.innerHTML = done
    ? `<div id="end" role="img" aria-label="All done">${s.cheer ? STAR + STAR + `<svg class="happy" viewBox="0 0 100 100" aria-hidden="true">${animalArt(s.animal)}</svg>` + STAR + STAR : `<svg class="ok" viewBox="0 0 100 100" aria-hidden="true">${PICTURES.finished[1]}</svg>`}</div>`
    : card(now, 'now' + (two && run.at === 0 ? lab : ''), two ? (run.at ? 'Then' : 'First') : 'Now') + (next ? ARROW + card(next, 'next' + lab, two ? 'Then' : 'Next') : '');
  const strip = $('strip'), showStrip = s.show === 'all' && n > 2;
  strip.hidden = !showStrip; strip.style.setProperty('--n', n); strip.className = s.rider ? '' : 'plain-strip';
  strip.innerHTML = showStrip ? run.steps.map((st, i) => `<li class="${i < run.at ? 'over' : i === run.at ? 'now' : ''}" aria-label="${esc(spokenName(st))}${i < run.at ? ', finished' : i === run.at ? ', now' : ''}"${i === run.at ? ' aria-current="step"' : ''}>${s.rider && i === run.at ? `<svg class="rider ${drawnAt === run.at - 1 ? 'hop' : ''}" viewBox="0 0 100 100" aria-hidden="true">${animalArt(s.animal)}</svg>` : ''}<span class="pic">${pictureSvg(pic(st.p))}</span></li>`).join('') : '';
  drawnAt = run.at;
  $('tick').hidden = done;
  $('tick').setAttribute('aria-label', done ? '' : `Finished: ${spokenName(now)}`);
  $('undo').classList.toggle('gone', run.at === 0);
  $('again').hidden = !(done && s.again);
  $('sound').setAttribute('aria-pressed', String(s.sound));
  drawTime();
}
const PLAY = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 11l22 13-22 13z"/></svg>', PAUSE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 10h8v28h-8zM26 10h8v28h-8z"/></svg>';
function drawTime() {
  const st = run.steps[run.at], bar = child.querySelector('.time');
  $('clock').hidden = !(st && st.t) || myClock.phase === 'done';
  if (!bar) return;
  const f = myClock.phase === 'ready' ? 1 : myClock.fraction();
  bar.firstChild.style.transform = `scaleX(${reduced.matches ? Math.ceil(f * 20) / 20 : f})`;
  bar.classList.toggle('over', myClock.phase === 'done');
  const want = myClock.phase === 'running' ? 'pause' : 'play';
  if ($('clock').dataset.is !== want) { $('clock').dataset.is = want; $('clock').innerHTML = want === 'pause' ? PAUSE : PLAY; }
  $('clock').setAttribute('aria-label', want === 'pause' ? 'Pause the timer' : `Start the timer, ${clockText((st.t || 0) * 1000)}`);
}
let lock = null;
async function awake() {
  const want = myClock.phase === 'running' && !document.hidden, k = plugin('KeepAwake');
  if (k) { (want ? k.keepAwake() : k.allowSleep()).catch(() => {}); return; }
  try {
    if (want && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
    else if (!want && lock) { const l = lock; lock = null; await l.release(); }
  } catch { lock = null; }
}
function beat() {
  if (myClock.phase !== 'running') return;
  if (myClock.tick() === 'done') {
    if (Date.now() - myClock.endedAt > 4000) disarm();   // slept through it: a late chime would only startle
    armed = []; saveRun(); awake(); say('Time is up.');
  }
  drawTime();
}
let lastBeat = 0;
(function loop(t) { if (t - lastBeat > 60) { lastBeat = t; beat(); } requestAnimationFrame(loop); })(0);
setInterval(() => { beat(); if (!gate.hidden && !held && performance.now() - gateSeen > 30000) { show(child); $('adults').focus({ preventScroll: true }); } }, 500);

function stopClock() { disarm(); myClock.reset(); awake(); }
let lastMove = -1e9;
function finish() {
  if (performance.now() - lastMove < 900) return;   // a double tap finishes one step, not two
  lastMove = performance.now();
  if (!B.finishStep(run)) return;
  stopClock(); saveRun();
  if (B.isDone(run)) { endSound(); say('All done.'); } else { stepSound(); say(`Now: ${spokenName(run.steps[run.at])}.`); }
  render();
  if (B.isDone(run)) (s.again ? $('again') : $('adults')).focus({ preventScroll: true });
}
$('tick').addEventListener('click', () => { if (s.who === 'adult') openGate('tick'); else finish(); });
$('undo').addEventListener('click', () => { if (performance.now() - lastMove < 600) return; lastMove = performance.now(); if (B.undoStep(run)) { stopClock(); saveRun(); play(t => back(ctx, t, vol())); say(`Back to: ${spokenName(run.steps[run.at])}.`); render(); $('tick').focus({ preventScroll: true }); } });
$('again').addEventListener('click', () => { if (performance.now() - lastMove < 900) return; restart(); $('tick').focus({ preventScroll: true }); });
$('sound').addEventListener('click', () => { s.sound = !s.sound; saveSettings(); render(); if (s.sound) { sample(); arm(); } else { disarm(); if (ctx) hush(ctx); } });
$('clock').addEventListener('click', () => {
  const st = run.steps[run.at]; if (!st?.t) return;
  if (myClock.phase === 'running') myClock.pause(); else if (myClock.phase === 'paused') myClock.resume(); else myClock.start({ ms: st.t * 1000 });
  say(myClock.phase === 'running' ? 'Timer started.' : 'Timer paused.');
  run.touched = Date.now(); saveRun(); arm(); awake(); drawTime();
});
function restart() { run = B.startRun(board()); stopClock(); drawnAt = -1; saveRun(); say(''); render(); }
function useBoard(id) { if (run.board === id) return; run.board = id; restart(); }
$('adults').addEventListener('click', () => openGate('settings'));

// ---------- Press and hold gate (the quiet timer's) ----------
const HOLD_MS = 3000, RING = 2 * Math.PI * 52, HELP = 'Press and hold the circle for about 3 seconds, until the ring is full. Then let go.';
let held = null, full = false, heldFrom = 0, holdRaf = 0, swallow = 0, gateFor = 'settings', gateSeen = 0, touched = -1e9, asked = false;
const ring = p => { $('gate-arc').style.strokeDashoffset = String(RING * (1 - p)); $('gate-arc').style.opacity = p > 0 ? 1 : 0; };
function openGate(what) { cancelHold(); asked = false; $('gate-help').textContent = HELP; gateSeen = performance.now(); gateFor = what; show(gate); gate.focus(); }
function cancelHold() { held = null; full = false; cancelAnimationFrame(holdRaf); ring(0); $('gate-live').textContent = ''; }
function passGate() { if (gateFor === 'tick') { show(child); finish(); if (!B.isDone(run)) $('tick').focus({ preventScroll: true }); } else openSettings(); }
function beginHold(by) {
  if (gate.hidden || held || full) return;
  held = by; heldFrom = gateSeen = performance.now(); $('gate-live').textContent = 'Holding.';
  holdRaf = requestAnimationFrame(function f(now) {
    if (!held) return;
    const p = Math.max(0, (now - heldFrom) / HOLD_MS);
    ring(Math.min(1, p));
    if (p >= 1) { full = true; $('gate-live').textContent = 'Ring full. Let go.'; return; }
    holdRaf = requestAnimationFrame(f);
  });
}
function endHold(e) {
  if (!held || held !== (e.type === 'keyup' ? e.key : 'p' + e.pointerId)) return;
  const open = full; cancelHold();
  if (!open || gate.hidden) return;
  if (e.type === 'pointerup') swallow = performance.now() + 400;
  passGate();
}
$('gate-hold').addEventListener('pointerdown', e => { touched = performance.now(); if (e.button === 0) beginHold('p' + e.pointerId); });
// Screen readers, switches and voice control can't hold: two presses with no finger or key behind them open it.
$('gate-hold').addEventListener('click', e => {
  gateSeen = performance.now();
  if (e.detail !== 0 || performance.now() - touched < 1500) return;
  if (!asked) { asked = true; $('gate-help').textContent = $('gate-live').textContent = 'To open this part, press Hold once more.'; return; }
  passGate();
});
gate.addEventListener('focusin', () => { gateSeen = performance.now(); });
window.addEventListener('pointerup', endHold);
window.addEventListener('pointercancel', cancelHold);
window.addEventListener('blur', cancelHold);
$('gate-hold').addEventListener('contextmenu', e => e.preventDefault());
$('gate-back').addEventListener('click', () => { cancelHold(); show(child); $('adults').focus(); });
document.addEventListener('click', e => { if (performance.now() < swallow) { e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { goBack(); return; }
  if (!gate.hidden && (e.key === ' ' || e.key === 'Enter') && e.target.id !== 'gate-back') { e.preventDefault(); if (!e.repeat) beginHold(e.key); }
});
document.addEventListener('keyup', e => { if ((e.key === ' ' || e.key === 'Enter') && held === e.key) { e.preventDefault(); endHold(e); } });
function show(el) { for (const x of [child, gate, settings, editor, picker]) x.hidden = x !== el; window.scrollTo(0, 0); if (el === child) render(); }
function goBack() {
  if (!picker.hidden) $('p-back').click(); else if (!editor.hidden) closeEditor(); else if (!settings.hidden) closeSettings(); else if (!gate.hidden) $('gate-back').click(); else return false;
  return true;
}

// ---------- Grown-ups screen ----------
let todayPick = -1;
const boardRow = b => `<button type="button" data-id="${b.id}" aria-pressed="${b.id === run.board}"><b>${esc(b.name)}</b><span>${b.steps.map(x => pictureSvg(pic(x.p))).join('')}</span></button>`;
function showSettings() {
  $('boards').innerHTML = boards.map(boardRow).join('');
  $('packs').innerHTML = Object.entries(B.PACKS).map(([k, [n]]) => `<button type="button" data-pack="${k}">${n}</button>`).join('');
  $('set-animal').innerHTML = ANIMALS.map(k => `<button type="button" data-v="${k}">${pictureSvg(k)}${pictureName(k)}</button>`).join('');
  for (const k of [...Object.keys(ENUMS), ...BOOLS]) for (const b of $('set-' + k)?.children || []) b.setAttribute('aria-pressed', String(b.dataset.v === String(s[k])));
  for (const b of $('looks').children) b.setAttribute('aria-pressed', String(Object.entries(LOOKS[b.dataset.look]).every(([k, v]) => s[k] === v)));
  $('today').hidden = B.isDone(run) || run.steps.length < 2;
  if (todayPick >= run.steps.length || todayPick < run.at) todayPick = -1;
  $('today-steps').innerHTML = run.steps.map((st, i) => i < run.at ? '' : `<button type="button" data-i="${i}" aria-pressed="${i === todayPick}">${pictureSvg(pic(st.p))}${esc(spokenName(st))}</button>`).join('');
  $('today-act').hidden = todayPick < 0; $('t-drop').disabled = run.steps.length < 2; $('t-add').disabled = run.steps.length >= B.MAX_STEPS;
  $('copy').textContent = 'Copy a link to it'; $('link').hidden = true;
  $('edit').textContent = `Edit "${board().name}"`;
}
function openSettings() { todayPick = -1; showSettings(); show(settings); $('settings-title').focus(); }
function closeSettings() { show(child); $('adults').focus({ preventScroll: true }); }
$('done').addEventListener('click', closeSettings);
$('boards').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; useBoard(b.dataset.id); showSettings(); [...$('boards').children].find(x => x.dataset.id === run.board)?.focus(); });
const addBoard = b => { if (boards.length >= B.MAX_BOARDS) return false; boards.push(b); saveBoards(); useBoard(b.id); return true; };
$('packs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (addBoard(B.fromPack(b.dataset.pack))) { showSettings(); $('boards').lastElementChild.scrollIntoView({ block: 'nearest' }); } });
$('new').addEventListener('click', () => { if (addBoard({ id: B.newId(), name: 'New board', steps: [{ p: 'tidy' }, { p: 'play' }] })) openEditor(); });
$('edit').addEventListener('click', () => openEditor());
$('today-steps').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = Number(b.dataset.i); todayPick = todayPick === i ? -1 : i; showSettings(); $('today-steps').querySelector(`[data-i="${i}"]`)?.focus(); });
const todayChanged = (i = -1) => { if (i === run.at) stopClock(); run.touched = Date.now(); saveRun(); todayPick = -1; showSettings(); };
$('t-swap').addEventListener('click', () => { const i = todayPick; pick(settings, k => { if (B.swapStep(run, i, k)) todayChanged(i); }); });
$('t-drop').addEventListener('click', () => { const i = todayPick; if (B.dropStep(run, i)) todayChanged(i); });
$('t-add').addEventListener('click', () => pick(settings, k => { if (B.addStep(run, k)) todayChanged(); }));
$('t-restart').addEventListener('click', () => { restart(); showSettings(); });
$('looks').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Object.assign(s, LOOKS[b.dataset.look]); saveSettings(); render(); showSettings(); endSound(); });
for (const k of [...Object.keys(ENUMS), ...BOOLS]) $('set-' + k)?.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  s[k] = BOOLS.includes(k) ? b.dataset.v === 'true' : b.dataset.v;
  saveSettings(); render(); showSettings(); $('set-' + k).querySelector(`[data-v="${s[k]}"]`)?.focus();
  if (k === 'sound' && !s.sound) { disarm(); if (ctx) hush(ctx); } else if (['animal', 'tune', 'volume', 'sound'].includes(k)) { sample(); if (myClock.phase === 'running') arm(); }
});

// ---------- Print, link, file ----------
$('print').addEventListener('click', () => {
  const b = board(), n = b.steps.length;
  const cols = n <= 2 ? 2 : n <= 4 ? 2 : 3;
  $('paper').innerHTML = `<h1>${esc(b.name)}</h1><ol style="--cols:${cols};--max:${n <= 2 ? 120 : n <= 4 ? 80 : n <= 6 ? 62 : n <= 9 ? 46 : 27}mm;--fs:${n <= 4 ? 20 : 15}pt">${b.steps.map((st, i) => `<li>${pictureSvg(pic(st.p))}${esc(nameOf(st))}${n > 2 ? `<div class="n">${i + 1}</div>` : ''}</li>`).join('')}</ol>`;
  if (plugin('Paper')) plugin('Paper').print({ name: b.name }).catch(() => {}); else window.print();
});
$('copy').addEventListener('click', () => {
  const l = `${NATIVE && SITE ? SITE : location.origin + location.pathname}#${B.toLink(board())}`;
  const fall = () => { $('link').hidden = false; $('link').value = l; $('link').select(); };
  $('link').value = l;
  if (navigator.clipboard) navigator.clipboard.writeText(l).then(() => { $('copy').textContent = 'Copied'; }).catch(fall); else fall();
});
$('save-file').addEventListener('click', () => {
  const paper = plugin('Paper');   // in the app, Android asks where to put it
  if (paper) {
    paper.save({ name: 'picture-boards.json', text: B.toBackup(boards, allPhotos()) })
      .then(r => { $('file-note').textContent = r.saved ? 'Saved.' : 'Not saved.'; }).catch(() => { $('file-note').textContent = 'That could not be saved.'; });
    return;
  }
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob([B.toBackup(boards, allPhotos())], { type: 'application/json' }));
  a.href = u; a.download = 'picture-boards.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  $('file-note').textContent = 'Saved to your downloads.';
});
$('open-file').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  try {
    const got = B.fromBackup(await file.text());
    let photos = 0, missed = 0;
    for (const [k, v] of got.photos) { if (hasPicture(k)) continue; if (ownKeys().length >= MAX_PHOTOS) { missed++; continue; } try { await putPhoto(k, v); photos++; } catch { missed++; } }
    const had = new Set(boards.map(b => b.id)), fresh = got.boards.filter(b => !had.has(b.id)).slice(0, B.MAX_BOARDS - boards.length);
    boards.push(...fresh); saveBoards(); showSettings();
    $('file-note').textContent = `Added ${fresh.length} ${fresh.length === 1 ? 'board' : 'boards'} and ${photos} ${photos === 1 ? 'picture' : 'pictures'}.${missed ? ` ${missed} pictures did not fit.` : ''}`;
  } catch { $('file-note').textContent = 'That file could not be read. Choose a file saved from Picture board.'; }
});

// ---------- Editor ----------
const MOVE = d => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const timeName = t => !t ? 'No timer' : `${t / 60} minute${t === 60 ? '' : 's'}`;
let sureDelete = 0;
function openEditor() { sureDelete = 0; showEditor(); show(editor); $('editor-title').focus(); }
function showEditor(focus) {
  const b = board(), n = b.steps.length;
  $('e-name').value = b.name; $('e-note').textContent = ''; $('e-add').disabled = n >= B.MAX_STEPS;
  $('e-delete').disabled = boards.length < 2; $('e-delete').textContent = 'Delete this board';
  $('e-steps').innerHTML = b.steps.map((st, i) => `<li data-i="${i}"><button type="button" class="pick" data-do="pick" aria-label="Step ${i + 1}: ${esc(spokenName(st))}. Change the picture">${pictureSvg(pic(st.p))}</button>
    <div class="fields"><input type="text" maxlength="24" value="${esc(st.n || '')}" placeholder="${esc(isOwn(st.p) ? 'Words' : pictureName(pic(st.p)))}" aria-label="Words for step ${i + 1}" autocomplete="off"><select aria-label="Timer for step ${i + 1}">${B.TIMES.map(t => `<option value="${t}"${(st.t || 0) === t ? ' selected' : ''}>${timeName(t)}</option>`).join('')}</select></div>
    <div class="moves"><button type="button" data-do="up" aria-label="Move step ${i + 1} up"${i ? '' : ' disabled'}>${MOVE('M12 30l12-12 12 12')}</button><button type="button" data-do="down" aria-label="Move step ${i + 1} down"${i < n - 1 ? '' : ' disabled'}>${MOVE('M12 18l12 12 12-12')}</button><button type="button" data-do="out" aria-label="Take out step ${i + 1}"${n > 1 ? '' : ' disabled'}>${MOVE('M14 14l20 20M34 14L14 34')}</button></div></li>`).join('');
  if (focus) $('e-steps').querySelector(`li[data-i="${focus[0]}"] [data-do="${focus[1]}"]:not(:disabled), li[data-i="${focus[0]}"] .pick`)?.focus();
}
// An edited board starts again from its first step.
function boardChanged(focus) { saveBoards(); run = B.startRun(board()); stopClock(); drawnAt = -1; saveRun(); if (focus !== false) showEditor(focus); }
$('e-steps').addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  const i = Number(b.closest('li').dataset.i), st = board().steps, what = b.dataset.do;
  if (what === 'pick') return pick(editor, k => { if (k !== st[i].p) { st[i].p = k; delete st[i].n; boardChanged([i, 'pick']); } }, () => showEditor([i, 'pick']));
  if (what === 'up') { st.splice(i - 1, 0, st.splice(i, 1)[0]); return boardChanged([i - 1, 'up']); }
  if (what === 'down') { st.splice(i + 1, 0, st.splice(i, 1)[0]); return boardChanged([i + 1, 'down']); }
  if (st.length > 1) { st.splice(i, 1); boardChanged([Math.min(i, st.length - 1), 'out']); }
});
$('e-steps').addEventListener('change', e => {
  const i = Number(e.target.closest('li').dataset.i), st = board().steps[i];
  if (e.target.tagName === 'SELECT') { const t = Number(e.target.value); if (t) st.t = t; else delete st.t; }
  else { const n = B.clean(e.target.value, 24); if (n) st.n = n; else delete st.n; e.target.value = n; }
  boardChanged(false);
});
$('e-name').addEventListener('change', () => { board().name = B.clean($('e-name').value, 40) || 'Board'; $('e-name').value = board().name; saveBoards(); });
$('e-add').addEventListener('click', () => pick(editor, k => { const st = board().steps; if (st.length < B.MAX_STEPS) { st.push({ p: k }); boardChanged([st.length - 1, 'pick']); } }));
$('e-copy').addEventListener('click', () => {
  const b = board();
  if (!addBoard({ id: B.newId(), name: B.clean(b.name.slice(0, 35) + ' copy', 40), steps: b.steps.map(x => ({ ...x })) })) { $('e-note').textContent = 'That is the most boards there can be. Delete one first.'; return; }
  showEditor(); $('e-note').textContent = 'This is the copy.'; $('editor-title').focus();
});
$('e-delete').addEventListener('click', () => {
  if (boards.length < 2) return;
  if (performance.now() - sureDelete > 6000) { sureDelete = performance.now(); $('e-delete').textContent = `Press again to delete "${board().name}"`; return; }
  boards = boards.filter(b => b.id !== run.board); saveBoards(); useBoard(boards[0].id); openSettings();
});
function closeEditor() { document.activeElement?.blur?.(); showSettings(); show(settings); $('edit').focus(); }
$('e-done').addEventListener('click', closeEditor);

// ---------- Picture picker ----------
let pickFrom = settings, pickDone = null, pickBack = null;
function pick(from, done, back) { pickFrom = from; pickDone = done; pickBack = back; $('p-find').value = ''; $('photo-note').textContent = 'Your own pictures stay on this device.'; showShelves(); show(picker); $('picker-title').focus(); }
function showShelves() {
  const q = $('p-find').value.trim().toLowerCase(), btn = k => `<button type="button" data-k="${k}">${pictureSvg(k)}${esc(pictureName(k))}</button>`;
  const own = q && !'our own picture'.includes(q) ? [] : ownKeys();
  $('shelves').innerHTML = (own.length ? `<h2>Our own</h2><div class="chips pics">${own.map((k, i) => `<span class="own"><button type="button" data-k="${k}" aria-label="Own picture ${i + 1}">${pictureSvg(k)}</button><button type="button" data-rm="${k}" aria-label="Remove own picture ${i + 1}">Remove</button></span>`).join('')}</div>` : '')
    + SHELVES.map(([name, keys]) => { const ks = keys.filter(k => !q || pictureName(k).toLowerCase().includes(q)); return ks.length ? `<h2>${name}</h2><div class="chips pics">${ks.map(btn).join('')}</div>` : ''; }).join('') || '<p class="hint">No picture by that name. You can add your own.</p>';
}
function choose(k) { const d = pickDone; show(pickFrom); d(k); if (pickFrom === settings) showSettings(); }
$('p-find').addEventListener('input', showShelves);
$('p-back').addEventListener('click', () => { show(pickFrom); if (pickBack) pickBack(); else (pickFrom === editor ? $('e-add') : $('settings-title')).focus(); });
let sureRm = '';
$('shelves').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.k) return choose(b.dataset.k);
  if (sureRm !== b.dataset.rm) { sureRm = b.dataset.rm; b.textContent = 'Sure?'; return; }
  sureRm = '';
  try { await removePhoto(b.dataset.rm); $('photo-note').textContent = 'Removed. Boards that used it show "Choose".'; } catch { $('photo-note').textContent = 'That picture could not be removed.'; }
  showShelves(); $('photo').focus();
});
$('photo').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  if (ownKeys().length >= MAX_PHOTOS) { $('photo-note').textContent = `That's ${MAX_PHOTOS} pictures already. Remove one first.`; return; }
  try { const k = await addPhoto(file); navigator.storage?.persist?.().catch(() => {}); if (!picker.hidden) choose(k); }
  catch { $('photo-note').textContent = 'That picture could not be used. Try a photo or a PNG or JPEG image.'; }
});

// ---------- Start up ----------
reduced.addEventListener('change', render);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelHold(); return; }
  const again = B.cleanRun({ ...run }, boards); if (again && again.at !== run.at && again.touched !== run.touched) { run = again; stopClock(); saveRun(); }
  beat(); arm(); awake(); if (!child.hidden) render();
});
window.addEventListener('storage', async e => { if (![KEY, BOARDS, RUN].includes(e.key)) return; await loadPhotos(); disarm(); load(); render(); if (!settings.hidden) showSettings(); if (!editor.hidden) showEditor(); });
// A link adds its board once and shows it.
function takeLink() {
  if (!location.hash) return;
  const b = B.fromLink(location.hash.slice(1));
  history.replaceState(null, '', location.pathname + location.search);
  if (!b) return;
  const same = boards.find(x => B.sameSteps(x.steps, b.steps));
  if (same) useBoard(same.id); else addBoard(b);
  render();
}
window.addEventListener('hashchange', () => { if (!child.hidden) takeLink(); });
load();
loadRecordings();
loadPhotos().then(() => { saveBoards(); takeLink(); beat(); if (!B.isDone(run)) saveRun(); render(); awake(); });
// The phone's back button closes what is open. It never leaves a board that has been started and not finished.
plugin('App')?.addListener('backButton', () => { if (!goBack() && (B.isDone(run) || (run.at === 0 && myClock.phase !== 'running'))) plugin('App').minimizeApp(); });
// The app already has its files on the phone, so only the website needs the offline copy.
if (!NATIVE && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
