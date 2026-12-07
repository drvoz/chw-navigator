// Demo backend: same interface as firebase.js, stored in localStorage and synced
// across tabs of one browser. Lets you rehearse with no Firebase project.
const PREFIX = 'chw-navigator:';
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('chw-navigator') : null;
const listeners = new Set();

function uid() {
  let id = sessionStorage.getItem(PREFIX + 'uid');
  if (!id) { id = 'demo-' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem(PREFIX + 'uid', id); }
  return id;
}
const key = (...p) => PREFIX + p.join('/');
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
function write(k, v) {
  if (v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v));
  notify(); channel?.postMessage('change');
}
function list(prefix) {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith(prefix)) out[k.slice(prefix.length)] = read(k);
  }
  return out;
}
function notify() { listeners.forEach((fn) => fn()); }
channel && (channel.onmessage = notify);
window.addEventListener('storage', (e) => e.key?.startsWith(PREFIX) && notify());
function watch(getter, cb) {
  let last;
  const run = () => { const v = getter(); const s = JSON.stringify(v); if (s !== last) { last = s; cb(v); } };
  listeners.add(run); queueMicrotask(run);
  return () => listeners.delete(run);
}

export function createLocalBackend() {
  const col = (code, name) => key('cohorts', code, name) + '/';
  let adminName = sessionStorage.getItem(PREFIX + 'admin');
  return {
    mode: 'demo',
    ready: Promise.resolve(),
    user: () => ({ uid: uid(), email: adminName || null }),
    isAdmin: () => !!adminName,
    async signInStudent() { return { uid: uid() }; },
    async signInAdmin() { adminName = 'facilitator@demo'; sessionStorage.setItem(PREFIX + 'admin', adminName); return { uid: uid(), email: adminName }; },
    async signOut() { adminName = null; sessionStorage.removeItem(PREFIX + 'admin'); },

    async createCohort(code, data) { write(key('cohorts', code), { ...data, open: true, createdAt: Date.now() }); },
    async updateCohort(code, patch) { write(key('cohorts', code), { ...read(key('cohorts', code)), ...patch }); },
    watchCohort: (code, cb) => watch(() => read(key('cohorts', code)), cb),

    async savePlay(code, play) { write(col(code, 'plays') + uid(), { ...play, at: Date.now() }); },
    watchPlays: (code, cb) => watch(() => list(col(code, 'plays')), cb),

    async submitIdea(code, idea) {
      if (!read(key('cohorts', code))?.open) throw new Error('This cohort is closed to new ideas');
      const id = Math.random().toString(36).slice(2, 12);
      write(col(code, 'ideas') + id, { ...idea, at: Date.now() });
      return id;
    },
    watchIdeas: (code, cb) => watch(() => Object.entries(list(col(code, 'ideas'))).map(([id, v]) => ({ id, ...v })), cb),
    async setIdeaHidden(code, id, hidden) { const k = col(code, 'ideas') + id; write(k, { ...read(k), hidden }); },

    async saveVotes(code, ideas) { write(col(code, 'votes') + uid(), { ideas, at: Date.now() }); },
    watchVotes: (code, cb) => watch(() => list(col(code, 'votes')), cb),
  };
}
