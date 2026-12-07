export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const $ = (sel, root = document) => root.querySelector(sel);

/** Replace a node's HTML only when it changed (keeps focus/typing elsewhere intact). */
export function patch(el, html) {
  if (!el) return;
  if (el.__html !== html) { el.__html = html; el.innerHTML = html; }
}

export function header(subtitle = '') {
  return `<header class="topbar">
    <a class="brand" href="#/"><span class="eyebrow">UICOMP · EQUIMED · UMED</span><span class="brand-title">CHW Navigator</span></a>
    <div class="topbar-right">${subtitle}</div>
  </header>`;
}

export function genCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 5 }, () => A[Math.floor(Math.random() * A.length)]).join('');
}

export function toast(msg, kind = '') {
  const t = document.createElement('div');
  t.className = `toast ${kind}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

/** Count votes per idea from { uid: { ideas: [...] } }. */
export function tally(votes) {
  const t = {};
  Object.values(votes || {}).forEach((v) => (v?.ideas || []).forEach((id) => { t[id] = (t[id] || 0) + 1; }));
  return t;
}
