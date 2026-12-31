import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const page = fs.readFileSync(new URL('../../meridian.html', import.meta.url), 'utf8');
const between = (a, b) => page.slice(page.indexOf(a), page.indexOf(b));
const source = between('  function skipRepeat(', '  // Finished copies stay as a record') + between('  function taskReservations(', '  function routinesForDay(')
  + between('  function mxSwipeEnd(', '  var mxSwiped') + between('  function mxDropTask(', '  var mxSwipeTask');
const { mxSwipeEnd, mxDropTask, mxDropSaid } = Function(source + '; return { mxSwipeEnd, mxDropTask, mxDropSaid };')();

test('letting go of a swipe closes, opens or deletes', () => {
  assert.equal(mxSwipeEnd(-20, 0, 340), 'shut');
  assert.equal(mxSwipeEnd(-70, 0, 340), 'open');
  assert.equal(mxSwipeEnd(-20, -0.8, 340), 'open');
  assert.equal(mxSwipeEnd(-90, 0.6, 340), 'shut');
  assert.equal(mxSwipeEnd(-230, 0, 340), 'gone');
  // A pull that is turned back before letting go never deletes.
  assert.equal(mxSwipeEnd(-230, 0.6, 340), 'shut');
  // A project with tasks only ever shows the button.
  assert.equal(mxSwipeEnd(-230, 0, 340, true), 'open');
});

// Invented samples only: this repo is public.
test('a swiped task goes, and a swiped repeat only loses this turn', () => {
  const once = { id: 'a', title: 'Buy paint' }, repeat = { id: 'c', title: 'Water plants', repeat: { template: 'r', cycle: '2030-01-08' } };
  const plan = { tasks: [once, repeat], recurring: [{ id: 'r', title: 'Water plants' }], schedules: { '2030-01-08': [{ id: 'b', kind: 'task', source: 'a', start: 540 }] } };
  assert.deepEqual(mxDropTask(plan, once).tasks, [repeat]);
  const skipped = mxDropTask(plan, repeat);
  assert.deepEqual(skipped.tasks, [once]);
  assert.deepEqual(skipped.recurring, [{ id: 'r', title: 'Water plants', skips: ['2030-01-08'] }]);
  assert.deepEqual(mxDropTask({ ...plan, recurring: [] }, repeat).tasks, [once]);
  assert.equal(mxDropSaid(plan, once), 'Deleted Buy paint. Its booked time stays.');
  assert.equal(mxDropSaid(plan, repeat), 'Skipped Water plants this time');
});
