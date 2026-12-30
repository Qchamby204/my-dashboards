import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const page = fs.readFileSync(new URL('../../meridian.html', import.meta.url), 'utf8');
const between = (a, b) => page.slice(page.indexOf(a), page.indexOf(b));
const make = (today, minute) => Function('realDay', 'mxNowMinute', 'target', 'resolveBlocks', between('  function prepareChange(', '  function moveBookings(') + '; return prepareChange;')(() => today, () => minute, () => '', (p) => p);

// Invented samples only: this repo is public.
const plan = (task, project) => ({ projects: [{ id: 'p', title: 'Paint shed', done: false, ...project }], tasks: [{ id: 't', title: 'Buy paint', project: 'p', position: null, plan: '', due: '', done: false, ...task }], routines: [] });

test('a task ticked on the day keeps the minute, and loses it when reopened', () => {
  const save = make('2030-01-08', 615), done = save(plan(), plan({ done: true }), '2030-01-08').tasks[0];
  assert.equal(done.completedOn, '2030-01-08');
  assert.equal(done.doneAt, 615);
  const later = make('2030-01-08', 900)(plan(done), plan(done), '2030-01-08').tasks[0];
  assert.equal(later.doneAt, 615);
  assert.equal('doneAt' in save(plan(done), plan({ ...done, done: false }), '2030-01-08').tasks[0], false);
});

test('a task ticked for another day gets no time', () => {
  assert.equal('doneAt' in make('2030-01-08', 615)(plan(), plan({ done: true }), '2030-01-07').tasks[0], false);
});

test('a finished project keeps its day, and one finished before this was saved gets none', () => {
  const save = make('2030-01-08', 615), before = plan();
  assert.equal(save(before, plan({}, { done: true }), '2030-01-07').projects[0].doneOn, '2030-01-08');
  assert.equal('doneOn' in save(plan({}, { done: true }), plan({}, { done: true, title: 'Paint the shed' }), '2030-01-08').projects[0], false);
  assert.equal('doneOn' in save(plan({}, { done: true, doneOn: '2030-01-02' }), plan({}, { done: false, doneOn: '2030-01-02' }), '2030-01-08').projects[0], false);
});
