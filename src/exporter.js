// CSV exports: raw ideas, and Kumu-ready elements/connections that attach to the
// CHW of the Future conceptual model (pillar labels and type "Pillar" match that map).
import { PILLARS, HORIZONS, SCENES } from './scenario.js';

const cell = (v) => {
  const s = Array.isArray(v) ? v.join('|') : String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCSV = (rows, cols) => [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n');

const pillarLabel = (id) => PILLARS.find((p) => p.id === id)?.label || 'Wildcard';
const horizonLabel = (id) => HORIZONS.find((h) => h.id === id)?.label || '';
const sceneTitle = (id) => SCENES[id]?.title || id;

export function ideasCSV(ideas, votes = {}) {
  return toCSV(ideas.map((i) => ({
    id: i.id, title: i.title, what: i.what, barrier: i.barrier, wish: i.wish, scene: sceneTitle(i.scene),
    pillar: pillarLabel(i.pillar), horizon: horizonLabel(i.horizon), users: i.users, tech: i.tech, votes: votes[i.id] || 0,
    hidden: i.hidden ? 'yes' : '',
  })), ['id', 'title', 'what', 'barrier', 'wish', 'scene', 'pillar', 'horizon', 'users', 'tech', 'votes', 'hidden']);
}

export function kumuElementsCSV(ideas, votes = {}) {
  const rows = ideas.filter((i) => !i.hidden).map((i) => ({
    Label: `${i.title} (#${i.id.slice(0, 4)})`, Type: 'Student idea',
    Description: `${i.what}${i.barrier ? ` Barrier: ${i.barrier}.` : ''}`,
    Pillar: pillarLabel(i.pillar), Horizon: horizonLabel(i.horizon), 'Story moment': sceneTitle(i.scene),
    Users: i.users, Tags: i.tech, Votes: votes[i.id] || 0,
  }));
  // Story moments as elements so ideas cluster around the barrier that sparked them
  const moments = [...new Set(ideas.filter((i) => !i.hidden).map((i) => i.scene))].map((s) => ({
    Label: `Barrier: ${SCENES[s]?.wish?.barrier || sceneTitle(s)}`, Type: 'Barrier', Description: `From the CHW Navigator scene "${sceneTitle(s)}".`,
  }));
  return toCSV([...rows, ...moments], ['Label', 'Type', 'Description', 'Pillar', 'Horizon', 'Story moment', 'Users', 'Tags', 'Votes']);
}

export function kumuConnectionsCSV(ideas) {
  const rows = [];
  for (const i of ideas.filter((x) => !x.hidden)) {
    const label = `${i.title} (#${i.id.slice(0, 4)})`;
    rows.push({ From: label, To: pillarLabel(i.pillar), Type: 'Expands', Label: 'expands' });
    const b = SCENES[i.scene]?.wish?.barrier;
    if (b) rows.push({ From: label, To: `Barrier: ${b}`, Type: 'Responds to', Label: 'responds to' });
  }
  return toCSV(rows, ['From', 'To', 'Type', 'Label']);
}

export function download(name, text, type = 'text/csv') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
