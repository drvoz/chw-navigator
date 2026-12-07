import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.window ??= { addEventListener() {} };
const { validateGraph, allPaths, newRun, applyChoice, ending, roleTally, wishesSeen } = await import('../src/engine.js');
const { SCENES, ROLES, ENDINGS } = await import('../src/scenario.js');

test('story graph is valid: every scene reachable, roles and meters known', () => {
  assert.deepEqual(validateGraph(), []);
});

test('every path ends, and every ending is reachable', () => {
  const paths = allPaths();
  assert.ok(paths.length > 50, `only ${paths.length} paths`);
  const seen = new Set();
  for (const p of paths) {
    let r = newRun();
    for (const c of p) r = applyChoice(r, c);
    assert.ok(r.done);
    for (const v of Object.values(r.meters)) assert.ok(v >= 0 && v <= 100);
    seen.add(ending(r.meters).id);
  }
  for (const e of ENDINGS) assert.ok(seen.has(e.id), `ending ${e.id} is unreachable`);
});

test('every role is used by at least one choice', () => {
  const used = new Set(Object.values(SCENES).flatMap((s) => s.choices.map((c) => c.role)));
  for (const k of Object.keys(ROLES)) assert.ok(used.has(k), `role ${k} never offered`);
});

test('role tally and wishes follow the path', () => {
  let r = newRun();
  r = applyChoice(r, 'drive');
  assert.equal(r.scene, 's1b');
  assert.equal(roleTally(r.path).outreach, 1);
  assert.deepEqual(wishesSeen(r).map((w) => w.id), ['w1']);
});
