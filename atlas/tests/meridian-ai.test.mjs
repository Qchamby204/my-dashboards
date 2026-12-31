import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const page = fs.readFileSync(new URL('../../meridian.html', import.meta.url), 'utf8');
const between = (a, b) => page.slice(page.indexOf(a), page.indexOf(b));
const source = `var realDay = () => "2030-01-08", mxNowMinute = () => 600, mxFixedWords = /dentist/i;
var addDays = (d, n) => new Date(Date.parse(d + "T12:00Z") + n * 864e5).toISOString().slice(0, 10);
var overlap = (rows, a, b) => rows.find((r) => r.start < b && a < r.end);
var addBooking = (plan, day, block) => ({ ...plan, schedules: { ...plan.schedules, [day]: [...plan.schedules?.[day] ?? [], block] } });
` + between('  var mxDayNames = [', '  // ---- AI quick add') + between('  // Pieces of a list:', '  // Each new row falls');
const { mxPieces, mxWorthAsking, mxAiItems, mxAddAll } = Function(source + '; return { mxPieces, mxWorthAsking, mxAiItems, mxAddAll };')();
const DAY = '2030-01-08';

test('a list splits at commas and a short item stays whole', () => {
  assert.deepEqual(mxPieces('water plants, gym at 5, and call the bank'), ['water plants', 'gym at 5', 'call the bank']);
  assert.deepEqual(mxPieces('gym at 5'), ['gym at 5']);
  assert.deepEqual(mxPieces('move 1,000 bricks'), ['move 1,000 bricks']);
});

test('only lists, feelings and long sentences are sent to AI', () => {
  for (const t of ['gym at 5', 'read 30 min tonight', 'dentist fri at 9:30 fixed']) assert.equal(mxWorthAsking(t), false, t);
  for (const t of ['stressed', 'gym at 5, water plants', 'I feel flat today', 'sweep and mop']) assert.equal(mxWorthAsking(t), true, t);
});

test('a reply is checked before it can reach the plan', () => {
  assert.deepEqual(mxAiItems(null, DAY), []);
  assert.deepEqual(mxAiItems([{ title: ' ' }, null, 'x', { title: 4 }], DAY), []);
  assert.equal(mxAiItems(Array(20).fill({ title: 'Sweep', date: DAY }), DAY).length, 8);
  const [a, b, c, d] = mxAiItems([
    { title: 'Sweep', date: '2030-02-31', start: null, minutes: null, fixed: true, suggested: false },
    { title: 'Mop', date: '2020-01-01', start: '25:00' },
    { title: 'Run', date: '2030-01-09', start: '17:00', minutes: 45, fixed: false, suggested: false },
    { title: 'Late', date: DAY, start: '23:30', minutes: 60, fixed: true }
  ], DAY);
  assert.deepEqual([a.date, a.start, a.fixed], [DAY, null, false]);
  assert.deepEqual([b.date, b.start], [DAY, null]);
  assert.deepEqual([c.date, c.start, c.end], ['2030-01-09', 1020, 1065]);
  assert.deepEqual([d.start, d.fixed], [null, false]);
});

test('a group is one change, and a taken time keeps the task without the time', () => {
  const plan = { projects: [], tasks: [], routines: [] };
  const next = mxAddAll(plan, [
    { id: 'a', title: 'Run', date: DAY, start: 1020, end: 1080, fixed: false },
    { id: 'b', title: 'Swim', date: DAY, start: 1050, end: 1110, fixed: false }
  ]);
  assert.deepEqual(plan.tasks, []);
  assert.deepEqual(next.tasks.map((t) => t.id), ['a', 'b']);
  assert.equal(next.schedules[DAY].length, 1);
});

test('no key is in the page, and the code stays out of the backed up storage', () => {
  assert.doesNotMatch(page, /sk-ant-|sb_secret_/);
  assert.doesNotMatch(between('  // ---- AI quick add', '  // ---- Goal stages'), /localStorage/);
});
