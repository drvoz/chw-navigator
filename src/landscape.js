// Idea landscape: a radial map (pillars as sectors, horizons as rings) rendered as an SVG string.
// Pure function: works in the browser and in node tests.
import { PILLARS, HORIZONS } from './scenario.js';

const lighten = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

/**
 * ideas: [{ id, title, pillar, horizon, votes }]
 * options: { size, labelTop, dark }
 */
export function landscapeSVG(ideas, { size = 900, labelTop = 12, dark = false } = {}) {
  const c = size / 2, R0 = size * 0.085, R = size * 0.355;
  const ringW = (R - R0) / HORIZONS.length;
  const n = PILLARS.length, seg = (2 * Math.PI) / n, start = -Math.PI / 2 - seg / 2;
  const ink = dark ? '#ffffff' : '#343333';
  const grid = dark ? 'rgba(255,255,255,.25)' : '#c9c2b8';
  const out = [];
  out.push(`<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Idea landscape" font-family="Arial, Helvetica, sans-serif">`);
  // sectors
  PILLARS.forEach((p, i) => {
    const a0 = start + i * seg, a1 = a0 + seg;
    const x0 = c + R * Math.cos(a0), y0 = c + R * Math.sin(a0), x1 = c + R * Math.cos(a1), y1 = c + R * Math.sin(a1);
    out.push(`<path d="M${c},${c} L${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1} Z" fill="${p.color}" fill-opacity="${dark ? 0.18 : 0.08}" stroke="${grid}"/>`);
    const am = a0 + seg / 2, lr = R + size * 0.06;
    const lx = c + lr * Math.cos(am), ly = c + lr * Math.sin(am);
    const words = p.label.split(' ');
    const half = Math.ceil(words.length / 2);
    const lines = words.length > 1 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [p.label];
    const fs = size * 0.021;
    out.push(`<text x="${lx}" y="${ly - ((lines.length - 1) * fs * 1.1) / 2 + fs * 0.35}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${dark ? lighten(p.color, 0.5) : p.color}">${lines.map((l, k) => `<tspan x="${lx}" dy="${k ? fs * 1.1 : 0}">${esc(l)}</tspan>`).join('')}</text>`);
  });
  // rings
  HORIZONS.forEach((h, k) => {
    const r = R0 + ringW * (k + 1);
    out.push(`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${grid}" stroke-dasharray="4 4"/>`);
    out.push(`<text x="${c + 4}" y="${c - (R0 + ringW * k) - ringW / 2}" font-size="${size * 0.013}" fill="${grid === '#c9c2b8' ? '#8a8178' : 'rgba(255,255,255,.6)'}">${esc(h.label)}</text>`);
  });
  out.push(`<circle cx="${c}" cy="${c}" r="${R0}" fill="#001e62"/>`);
  out.push(`<text x="${c}" y="${c - 4}" text-anchor="middle" fill="#fff" font-size="${size * 0.02}" font-weight="700">CHW of</text>`);
  out.push(`<text x="${c}" y="${c + size * 0.022}" text-anchor="middle" fill="#fff" font-size="${size * 0.02}" font-weight="700">the Future</text>`);

  // place ideas
  const maxV = Math.max(1, ...ideas.map((i) => i.votes || 0));
  const ranked = [...ideas].sort((a, b) => (b.votes || 0) - (a.votes || 0));
  const labelled = new Set(ranked.slice(0, labelTop).filter((i) => (i.votes || 0) > 0).map((i) => i.id));
  const placed = [];
  for (const idea of ranked) {
    const pi = Math.max(0, PILLARS.findIndex((p) => p.id === idea.pillar));
    const hi = Math.max(0, HORIZONS.findIndex((h) => h.id === idea.horizon));
    const rad = 5 + 13 * Math.sqrt((idea.votes || 0) / maxV);
    let best = null;
    for (let t = 0; t < 60; t++) {
      const u = hash(idea.id + ':' + t), v = hash(t + ':' + idea.id);
      const a = start + pi * seg + seg * (0.1 + 0.8 * u);
      const r = R0 + ringW * hi + ringW * (0.15 + 0.7 * v);
      const x = c + r * Math.cos(a), y = c + r * Math.sin(a);
      const clash = placed.reduce((m, p) => Math.max(m, p.rad + rad + 2 - Math.hypot(p.x - x, p.y - y)), -Infinity);
      if (!best || clash < best.clash) best = { x, y, clash };
      if (clash <= 0) break;
    }
    placed.push({ ...best, rad, idea, color: PILLARS[pi].color });
  }
  for (const p of placed) {
    out.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.rad.toFixed(1)}" fill="${p.color}" fill-opacity=".85" stroke="#fff" stroke-width="1.5"><title>${esc(p.idea.title)} (${p.idea.votes || 0} votes)</title></circle>`);
  }
  const boxes = [];
  const fsz = size * 0.015;
  for (const p of placed.filter((q) => labelled.has(q.idea.id))) {
    const t = p.idea.title.length > 26 ? p.idea.title.slice(0, 25) + '…' : p.idea.title;
    const w = t.length * fsz * 0.56, h = fsz * 1.2;
    const right = p.x < c + R * 0.55; // keep labels inside the frame
    const x = right ? p.x + p.rad + 3 : p.x - p.rad - 3 - w;
    let y = p.y - h / 2;
    for (let k = 0; k < 6 && boxes.some((b) => x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y); k++) y += h * (k % 2 ? -(k + 1) : k + 1);
    boxes.push({ x, y, w, h });
    out.push(`<text x="${x.toFixed(1)}" y="${(y + h * 0.8).toFixed(1)}" font-size="${fsz}" font-weight="700" fill="${ink}" paint-order="stroke" stroke="${dark ? '#001e62' : '#fff'}" stroke-width="3">${esc(t)}</text>`);
  }
  out.push('</svg>');
  return out.join('');
}
