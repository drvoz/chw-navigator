import { test } from 'node:test';
import assert from 'node:assert/strict';
const { landscapeSVG } = await import('../src/landscape.js');
const { kumuElementsCSV, kumuConnectionsCSV, ideasCSV } = await import('../src/exporter.js');

const ideas = Array.from({ length: 40 }, (_, i) => ({
  id: 'id' + i + 'xyz', title: `Idea "${i}", with comma`, what: 'Does a thing', pillar: ['fin', 'wf', 'dig', 'int', 'evi', 'wild'][i % 6],
  horizon: ['now', 'near', 'moon'][i % 3], scene: i % 2 ? 's3' : 'free', users: ['CHW'], tech: ['AI'], votes: i % 7, hidden: i === 3,
}));

test('landscape renders one dot per idea and escapes text', () => {
  const svg = landscapeSVG(ideas);
  assert.equal((svg.match(/<circle [^>]*fill-opacity=".85"/g) || []).length, 40);
  assert.ok(!svg.includes('"0", with'));
});

test('Kumu exports skip hidden ideas and link ideas to pillars and barriers', () => {
  const el = kumuElementsCSV(ideas);
  const cx = kumuConnectionsCSV(ideas);
  assert.ok(el.startsWith('Label,Type'));
  assert.ok(!el.includes('(#id3x'));
  assert.ok(cx.includes(',Sustainable financing,Expands'));
  assert.ok(cx.includes('Barrier: Understanding medicines'));
  assert.equal(ideasCSV(ideas).split('\n').length, 41);
});
