// Story engine: pure functions, unit tested.
import { SCENES, START, METERS, ENDINGS, ROLES } from './scenario.js';

const clamp = (n) => Math.max(0, Math.min(100, n));

export function newRun() {
  return {
    scene: START,
    meters: Object.fromEntries(Object.entries(METERS).map(([k, m]) => [k, m.start])),
    path: [],          // [{ scene, choice, role }]
    wishes: {},        // wishId -> text (kept on the device until submitted)
    last: null,        // { title, result, fx, role } of the most recent choice
    done: false,
  };
}

export function applyChoice(run, choiceId) {
  const scene = SCENES[run.scene];
  if (!scene || run.done) throw new Error('No active scene');
  const choice = scene.choices.find((c) => c.id === choiceId);
  if (!choice) throw new Error(`Unknown choice ${choiceId}`);
  const meters = { ...run.meters };
  for (const [k, v] of Object.entries(choice.fx || {})) meters[k] = clamp(meters[k] + v);
  const done = choice.then === 'END';
  return {
    ...run,
    meters,
    scene: done ? run.scene : choice.then,
    path: [...run.path, { scene: run.scene, choice: choice.id, role: choice.role }],
    last: { title: scene.title, label: choice.label, result: choice.result, fx: choice.fx || {}, role: choice.role },
    done,
  };
}

export const ending = (meters) => ENDINGS.find((e) => e.when(meters));

export function roleTally(path) {
  const t = Object.fromEntries(Object.keys(ROLES).map((k) => [k, 0]));
  path.forEach((p) => { t[p.role] = (t[p.role] || 0) + 1; });
  return t;
}

/** All wish prompts the player passed through, in order. */
export function wishesSeen(run) {
  const ids = run.path.map((p) => p.scene);
  if (!run.done && !ids.includes(run.scene)) ids.push(run.scene);
  return ids.map((s) => SCENES[s]?.wish && { ...SCENES[s].wish, scene: s, title: SCENES[s].title }).filter(Boolean);
}

/** Validate the scene graph (used by tests). */
export function validateGraph() {
  const errors = [];
  const reach = new Set();
  const stack = [START];
  while (stack.length) {
    const id = stack.pop();
    if (reach.has(id)) continue;
    reach.add(id);
    const s = SCENES[id];
    if (!s) { errors.push(`Missing scene ${id}`); continue; }
    if (!s.choices?.length) errors.push(`Scene ${id} has no choices`);
    for (const c of s.choices || []) {
      if (!ROLES[c.role]) errors.push(`${id}.${c.id}: unknown role ${c.role}`);
      if (c.then !== 'END') stack.push(c.then);
      for (const k of Object.keys(c.fx || {})) if (!METERS[k]) errors.push(`${id}.${c.id}: unknown meter ${k}`);
    }
  }
  for (const id of Object.keys(SCENES)) if (!reach.has(id)) errors.push(`Unreachable scene ${id}`);
  const wishIds = Object.values(SCENES).filter((s) => s.wish).map((s) => s.wish.id);
  if (new Set(wishIds).size !== wishIds.length) errors.push('Duplicate wish ids');
  return errors;
}

/** Every path through the story (for tests and the facilitator's choice map). */
export function allPaths(scene = START, path = []) {
  const s = SCENES[scene];
  return s.choices.flatMap((c) => (c.then === 'END' ? [[...path, c.id]] : allPaths(c.then, [...path, c.id])));
}
