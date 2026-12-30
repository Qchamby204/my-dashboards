import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const page = fs.readFileSync(new URL('../../meridian.html', import.meta.url), 'utf8');
const between = (a, b) => page.slice(page.indexOf(a), page.indexOf(b));
const source = 'var isDate = () => true, overlap = () => null, addDays = (d, n) => new Date(Date.parse(d + "T12:00Z") + n * 864e5).toISOString().slice(0, 10);\n' + between('  function cycleStart(', '  // Added Dec 2026: change a recurring task')
  + between('  function moveBookings(', '  function nextProjectTask(') + between('  function editRecurring(', '  function deferTask(');
const { editRecurring, stopRecurring, repeatDue, repeatsFor, withRepeats, dropStandIns, skipRepeat, removeRecurring } = Function(source + '; return { editRecurring, stopRecurring, repeatDue, repeatsFor, withRepeats, dropStandIns, skipRepeat, removeRecurring };')();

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

const due = (frequency, when, day, group = 'Home') => repeatDue({ frequency, when, group }, day);

test('a repeat is due on its own day, week, month or year', () => {
  // 2030-01-05 is a Saturday.
  assert.equal(due('Daily', undefined, '2030-01-05'), '2030-01-05');
  assert.equal(due('Daily', undefined, '2030-01-05', 'Practice'), '');
  assert.equal(due('Daily', 'weekends', '2030-01-05'), '2030-01-05');
  assert.equal(due('Weekly', '0', '2030-01-09'), '2030-01-13');
  assert.equal(due('Weekly', '1', '2030-01-09'), '2030-01-07');
  assert.equal(due('Monthly', '31', '2030-02-10'), '2030-02-28');
  assert.equal(due('Yearly', '3', '2030-07-01'), '2030-03-01');
  assert.equal(due('Yearly', undefined, '2030-07-01'), '2030-01-01');
});

test('recurring tasks appear by themselves and only save what was used', () => {
  const saved = { ...plan(), tasks: [], schedules: {}, recurring: [
    { id: 'd', title: 'Water plants', frequency: 'Daily', group: 'Home' },
    { id: 'w', title: 'Mop', frequency: 'Weekly', group: 'Home', when: '2' },
    { id: 'y', title: 'Service furnace', frequency: 'Yearly', group: 'Home' },
    { id: 'off', title: 'Paused', frequency: 'Daily', group: 'Home', on: false }
  ] };
  const shown = withRepeats(saved, '2030-01-09');
  // Tuesday's task carries on to Wednesday until it is done; the yearly one has no day.
  assert.deepEqual(shown.tasks.map((t) => [t.title, t.plan]), [['Water plants', '2030-01-09'], ['Mop', '2030-01-09'], ['Service furnace', '']]);
  assert.deepEqual(dropStandIns(shown, shown, saved).tasks, []);
  const ticked = { ...shown, tasks: shown.tasks.map((t) => t.title === 'Mop' ? { ...t, done: true, completedOn: '2030-01-09' } : t) };
  const kept = dropStandIns(ticked, shown, saved);
  assert.deepEqual(kept.tasks.map((t) => t.title), ['Mop']);
  assert.equal(withRepeats(kept, '2030-01-11').tasks.filter((t) => t.title === 'Mop').length, 1);
  assert.equal(repeatsFor(kept, '2030-01-14').find((x) => x.template.id === 'w').task.plan, '2030-01-15');
  const booked = { ...shown, schedules: { '2030-01-09': [{ id: 'b', kind: 'task', source: shown.tasks[0].id, start: 540, end: 600 }] } };
  assert.deepEqual(dropStandIns(booked, shown, saved).tasks.map((t) => t.title), ['Water plants']);
  const skipped = skipRepeat(shown, shown.tasks[0]);
  assert.equal(repeatsFor(skipped, '2030-01-09').some((x) => x.template.id === 'd'), false);
  assert.equal(repeatsFor(skipped, '2030-01-10').some((x) => x.template.id === 'd'), true);
});

test('turning a repeat off or deleting it clears unfinished copies and keeps finished ones', () => {
  const off = editRecurring(plan(), { ...plan().recurring[0], on: false });
  // The booked copy and the renamed one were changed by hand, so they stay.
  assert.deepEqual(off.tasks.map((t) => t.plan), ['2030-01-07', '2030-01-08', '2030-01-09']);
  const bare = editRecurring({ ...plan(), schedules: {} }, { ...plan().recurring[0], on: false });
  assert.deepEqual(bare.tasks.map((t) => t.plan), ['2030-01-07', '2030-01-09']);
  const gone = removeRecurring(plan(), 'r');
  assert.equal(gone.recurring.length, 0);
  assert.deepEqual(gone.tasks.map((t) => t.done), [true]);
});
