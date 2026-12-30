import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const page = fs.readFileSync(new URL('../../meridian.html', import.meta.url), 'utf8');
const between = (a, b) => page.slice(page.indexOf(a), page.indexOf(b));
const source = 'var isDate = () => true, overlap = () => null;\n' + between('  function cycleStart(', '  function loadRecurringTasks(')
  + between('  function moveBookings(', '  function nextProjectTask(') + between('  function editRecurring(', '  function deferTask(');
const { editRecurring, stopRecurring } = Function(source + '; return { editRecurring, stopRecurring };')();

// Invented samples only: this repo is public.
const copy = (day, extra) => ({ id: 'repeat-r-Daily-' + day, title: 'Water plants', project: '', position: null, plan: day, due: '', done: false, repeat: { template: 'r', frequency: 'Daily', group: 'Home', cycle: day }, ...extra });
const plan = () => ({
  projects: [], routines: [], recurring: [{ id: 'r', title: 'Water plants', frequency: 'Daily', group: 'Home' }],
  tasks: [copy('2030-01-07', { done: true }), copy('2030-01-08'), copy('2030-01-09', { title: 'Water twice' })],
  schedules: { '2030-01-08': [{ id: 'b', kind: 'task', source: 'repeat-r-Daily-2030-01-08', title: 'Water plants', start: 540, end: 600 }] }
});

test('editing a recurring task updates unfinished copies and leaves finished ones', () => {
  const before = plan(), next = editRecurring(before, { id: 'r', title: 'Water beds', frequency: 'Weekly', group: 'Personal' });
  assert.deepEqual(before, plan());
  assert.deepEqual(next.tasks[0], before.tasks[0]);
  assert.equal(next.tasks[1].title, 'Water beds');
  assert.deepEqual(next.tasks[1].repeat, { template: 'r', frequency: 'Weekly', group: 'Personal', cycle: '2030-01-07' });
  assert.equal(next.tasks[2].title, 'Water twice');
});

test('stopping a repeat turns the opened copy into one task and moves its booking', () => {
  const next = stopRecurring(plan(), 'r', '2030-01-09', { title: 'Water beds', project: '', plan: '2030-01-10', copyId: 'repeat-r-Daily-2030-01-08' });
  assert.equal(next.recurring.length, 0);
  assert.equal(next.tasks.length, 3);
  assert.equal(next.tasks[1].repeat, undefined);
  assert.equal(next.tasks[1].plan, '2030-01-10');
  assert.deepEqual(next.schedules['2030-01-08'], []);
  assert.equal(next.schedules['2030-01-10'][0].id, 'b');
});

test('stopping a repeat with no unfinished copy adds one task and keeps the finished copy', () => {
  const next = stopRecurring(plan(), 'r', '2030-01-07', { title: 'Water plants', project: '', plan: '' });
  assert.equal(next.tasks.length, 4);
  assert.deepEqual(next.tasks[0], plan().tasks[0]);
  assert.equal(next.tasks[3].repeat, undefined);
});
