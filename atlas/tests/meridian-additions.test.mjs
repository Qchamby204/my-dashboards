import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const page = fs.readFileSync(new URL('../../meridian.html', import.meta.url), 'utf8');
const source = page.slice(page.indexOf('  function mergeAdditions('), page.indexOf('  window.MeridianAdditions ='));
const mergeAdditions = Function(source + '; return mergeAdditions;')();

// Invented samples only: this repo is public.
const saved = () => ({
  projects: [{ id: 'a', title: 'Garden', start: '2030-01-01', end: '2030-02-01', done: false, stages: [{ id: 's', title: 'Dig', done: true }] }],
  tasks: [{ id: 't', project: 'a', title: 'Buy seeds', done: false }],
  routines: [], recurring: [{ id: 'home-1', title: 'Sweep', frequency: 'Daily', group: 'Home' }], schedules: { '2030-01-02': [] }
});
const extra = {
  projects: [{ id: 'n1', title: 'garden ' }, { id: 'n2', title: 'Shed' }],
  tasks: [{ id: 'n3', project: 'n1', title: 'Water beds' }, { id: 'n4', project: 'n1', title: 'buy seeds' }, { id: 'n5', project: 'n2', title: 'Paint' }],
  recurring: [{ id: 'n6', title: 'Clean floor', covers: ['home-1'] }, { id: 'n7', title: 'Dust' }]
};

test('Meridian additions keep every saved item and join matching projects', () => {
  const before = saved(), { plan, added } = mergeAdditions(before, extra);
  assert.deepEqual(before, saved());
  assert.deepEqual(plan.projects[0], before.projects[0]);
  assert.deepEqual(plan.tasks[0], before.tasks[0]);
  assert.deepEqual(plan.schedules, before.schedules);
  assert.deepEqual(plan.tasks.slice(1).map(t => [t.id, t.project]), [['n3', 'a'], ['n5', 'n2']]);
  assert.deepEqual(plan.recurring.map(t => t.id), ['home-1', 'n7']);
  assert.equal('covers' in plan.recurring[1], false);
  assert.deepEqual(added, { projects: 1, tasks: 2, recurring: 1, skipped: 3 });
});

test('Meridian additions can be repeated without duplicates', () => {
  const once = mergeAdditions(saved(), extra).plan, twice = mergeAdditions(once, extra);
  assert.deepEqual(twice.plan, once);
  assert.equal(twice.added.projects + twice.added.tasks + twice.added.recurring, 0);
});

test('Saving project dates keeps the road map', () => {
  assert.match(page, /save\(\{ \.\.\.p, \.\.\.next, id: p\?\.id \?\? uid\(\) \}\)/);
});
