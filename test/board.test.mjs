import test from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../board.js';
import { PICTURES } from '../pictures.js';
import { SHELVES } from '../art.js';

test('every picture is on exactly one shelf, and every shelf entry exists', () => {
  const on = SHELVES.flatMap(s => s[1]);
  assert.equal(new Set(on).size, on.length);
  assert.deepEqual([...on].sort(), Object.keys(PICTURES).sort());
});
test('packs use real pictures and fit', () => { for (const k in B.PACKS) { const b = B.fromPack(k); assert.equal(B.cleanBoard(b).steps.length, B.PACKS[k][1].length, k); } });
test('a run goes forward, back and stops at the end', () => {
  const r = B.startRun(B.fromPack('firstthen'));
  assert.equal(B.undoStep(r), false); assert.ok(B.finishStep(r)); assert.ok(B.undoStep(r)); assert.ok(B.finishStep(r)); assert.ok(B.finishStep(r));
  assert.ok(B.isDone(r)); assert.equal(B.finishStep(r), false); assert.ok(B.undoStep(r)); assert.equal(B.isDone(r), false);
});
test("today's changes leave the board alone and never touch the past", () => {
  const b = B.fromPack('morning'), r = B.startRun(b); B.finishStep(r);
  assert.equal(B.swapStep(r, 0, 'bath'), false); assert.ok(B.swapStep(r, 3, 'snack')); assert.equal(r.steps[3].was, 'breakfast'); assert.equal(b.steps[3].p, 'breakfast');
  assert.ok(B.swapStep(r, 3, 'lunch')); assert.equal(r.steps[3].was, 'breakfast'); assert.ok(B.swapStep(r, 3, 'breakfast')); assert.equal(r.steps[3].was, undefined);
  assert.ok(B.dropStep(r, 5)); assert.equal(r.steps.length, 6); assert.equal(b.steps.length, 7); assert.ok(B.addStep(r, 'bus')); assert.equal(B.addStep(r, 'constructor'), false);
});
test('links carry pictures and timers only', () => {
  const b = { id: 'babcd1', name: 'Sam at home', steps: [{ p: 'work', t: 300, n: 'Sam' }, { p: 'own-abcdef' }, { p: 'play' }] };
  const l = B.toLink(b); assert.equal(l, 's=work-300.choose.play'); assert.ok(!/Sam|own/.test(l));
  assert.ok(B.sameSteps(B.fromLink(l).steps, [{ p: 'work', t: 300 }, { p: 'choose' }, { p: 'play' }]));
  assert.equal(B.fromLink('s=constructor.__proto__.own-abcdef'), null); assert.equal(B.fromLink('x=1'), null);
  assert.equal(B.fromLink('s=' + 'play.'.repeat(50)).steps.length, B.MAX_STEPS); assert.equal(B.fromLink('s=play-77').steps[0].t, undefined);
});
test('bad stored boards are dropped or repaired', () => {
  assert.deepEqual(B.cleanBoards('x'), []); assert.deepEqual(B.cleanBoards([null, {}, { steps: [] }, { steps: [{ p: 'toString' }] }]), []);
  const [b] = B.cleanBoards([{ id: '<x>', name: 'a\u0000' + 'b'.repeat(99), steps: [{ p: 'play', n: 5, t: 61, was: 'bed' }] }]);
  assert.match(b.id, /^b/); assert.equal(b.name.length, 40); assert.deepEqual(b.steps, [{ p: 'play' }]);
  assert.equal(B.cleanBoards([{ id: 'baaaa1', steps: [{ p: 'play' }] }, { id: 'baaaa1', steps: [{ p: 'bed' }] }]).length, 1);
});
test('a run is picked up, or starts again on a new day', () => {
  const b = B.fromPack('morning'), now = new Date(2026, 5, 2, 9).getTime(), r = B.startRun(b, now); B.finishStep(r, now);
  const back = t => B.cleanRun(JSON.parse(JSON.stringify(r)), [b], t);
  assert.equal(back(now + 8 * 3600e3).at, 1); assert.equal(back(now + 24 * 3600e3).at, 0);
  const late = B.startRun(b, new Date(2026, 5, 2, 23, 50).getTime()); B.finishStep(late, late.touched); assert.equal(B.cleanRun(late, [b], late.touched + 1800e3).at, 1);
  assert.equal(B.cleanRun({ ...r, at: 99 }, [b], now), null); assert.equal(B.cleanRun(r, [], now), null); assert.equal(B.cleanRun({ ...r, steps: [{ p: 'nope' }] }, [b], now), null); assert.equal(B.cleanRun(null, [b], now), null);
});
test('backup round trip, and a hostile file', () => {
  const b = B.fromPack('toilet'), out = B.fromBackup(B.toBackup([b], { 'own-abcdef': 'data:image/jpeg;base64,AAAA' }));
  assert.deepEqual(out.boards, [b]); assert.equal(out.photos.length, 1);
  assert.throws(() => B.fromBackup('{}')); assert.throws(() => B.fromBackup('nope'));
  assert.equal(B.fromBackup(JSON.stringify({ app: 'picture-board', photos: { 'own-abcdef': 'data:image/svg+xml,<svg onload=x>', bad: 'data:image/jpeg;base64,AAAA', 'own-abcdeg': 'data:image/jpeg;base64,A"><script>' } })).photos.length, 0);
});
