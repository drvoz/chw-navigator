import { esc, $, patch, header, toast, genCode, tally } from '../ui.js';
import { SCENES, START, ROLES, ENDINGS, PILLARS, HORIZONS } from '../scenario.js';
import { landscapeSVG } from '../landscape.js';
import { ideasCSV, kumuElementsCSV, kumuConnectionsCSV, download } from '../exporter.js';
import { ADMIN_EMAILS } from '../config.js';

const LAST = 'chw-navigator:lastCohort';

// Scenes in story order (breadth-first from START) for the choice map
function sceneOrder() {
  const seen = [], q = [START];
  while (q.length) {
    const id = q.shift();
    if (seen.includes(id) || !SCENES[id]) continue;
    seen.push(id);
    SCENES[id].choices.forEach((c) => c.then !== 'END' && q.push(c.then));
  }
  return seen;
}

export function renderHost(app, be, codeArg) {
  const unsubs = [];
  const st = { cohort: undefined, plays: {}, ideas: [], votes: {} };
  app.innerHTML = `${header('<span id="who"></span>')}<main id="main"></main>`;
  const main = $('#main', app);

  be.ready.then(() => (be.isAdmin() ? start() : signInScreen()));

  function signInScreen() {
    main.innerHTML = `<div class="card narrow"><h2 class="bar">Facilitator sign-in</h2>
      <p>Sign in with an approved Google account${be.mode === 'demo' ? ' (demo mode: any click works)' : ''}.</p>
      <button class="btn primary" id="signin">Sign in with Google</button><p class="small muted" id="err"></p></div>`;
    $('#signin', main).onclick = async () => {
      try {
        await be.signInAdmin();
        if (!be.isAdmin()) { $('#err', main).textContent = `${be.user()?.email} is not on the facilitator list (${ADMIN_EMAILS.join(', ')}).`; await be.signOut(); return; }
        start();
      } catch (e) { $('#err', main).textContent = e.message; }
    };
  }

  function start() {
    $('#who', app).innerHTML = `<span class="small">${esc(be.user()?.email || '')}</span>`;
    const code = codeArg || localStorage.getItem(LAST);
    if (code && !codeArg) { location.hash = `#/host/${code}`; return; }
    if (!code) return setup();
    localStorage.setItem(LAST, code);
    watch(code);
  }

  function setup() {
    main.innerHTML = `<form class="card narrow" id="setup"><h2 class="bar">New cohort</h2>
      <p>A cohort is one group of students, for example “EquIMED M2, spring 2027” or “UMED 2027”. Students play on their own time with the cohort code; their ideas land on a shared map.</p>
      <label>Cohort name<input name="name" maxlength="60" required placeholder="EquIMED M2 · Spring 2027" /></label>
      <button class="btn primary" type="submit">Create cohort</button>
      <hr/><label>…or open an existing cohort code<input id="reopen" maxlength="5" /></label><button class="btn" type="button" id="reopenbtn">Open</button></form>`;
    const f = $('#setup', main);
    f.onsubmit = async (e) => {
      e.preventDefault();
      const code = genCode();
      try { await be.createCohort(code, { name: f.name.value.trim(), createdBy: be.user()?.email || '' }); location.hash = `#/host/${code}`; }
      catch (err) { toast(err.message, 'bad'); }
    };
    $('#reopenbtn', f).onclick = () => { const c = $('#reopen', f).value.trim().toUpperCase(); if (c) location.hash = `#/host/${c}`; };
  }

  function watch(code) {
    main.innerHTML = `<div class="host"><div class="card host-bar" id="bar"></div>
      <div class="stats" id="stats"></div>
      <div class="two-col"><div class="card" id="choices"></div><div class="card" id="roles"></div></div>
      <div class="two-col land"><div class="card map" id="map"></div><div class="card" id="ideas"></div></div></div>`;
    unsubs.push(be.watchCohort(code, (c) => { st.cohort = c; render(code); }));
    unsubs.push(be.watchPlays(code, (p) => { st.plays = p || {}; render(code); }));
    unsubs.push(be.watchIdeas(code, (i) => { st.ideas = i || []; render(code); }));
    unsubs.push(be.watchVotes(code, (v) => { st.votes = v || {}; render(code); }));
    main.onclick = (e) => onClick(e, code);
  }

  function render(code) {
    if (st.cohort === undefined) return;
    if (st.cohort === null) {
      localStorage.removeItem(LAST);
      main.innerHTML = `<div class="card narrow"><h2 class="bar">No cohort ${esc(code)}</h2><a class="btn" href="#/host">Create one</a></div>`;
      return;
    }
    const base = `${location.origin}${location.pathname}${location.search}`;
    const plays = Object.values(st.plays);
    const done = plays.filter((p) => p.completed);
    const counts = tally(st.votes);
    patch($('#bar', main), `
      <div class="host-code"><span class="eyebrow">COHORT CODE</span><b>${esc(code)}</b><span class="small muted">${esc(base)}#/play/${esc(code)}</span></div>
      <div class="host-phase"><span class="eyebrow">COHORT</span><b>${esc(st.cohort.name)}</b><span class="small">${st.cohort.open ? 'Open to new ideas' : 'Closed'}</span></div>
      <div class="host-actions">
        <button class="btn ghost" data-act="copy">Copy student link</button>
        <a class="btn ghost" href="#/board/${code}" target="_blank">Projector ↗</a>
        <button class="btn ghost" data-act="toggle">${st.cohort.open ? 'Close cohort' : 'Reopen cohort'}</button>
        <button class="btn ghost" data-act="csv">Ideas CSV</button>
        <button class="btn primary" data-act="kumu">Kumu export</button>
        <button class="btn ghost" data-act="new">New cohort</button>
      </div>`);

    const programs = {};
    plays.forEach((p) => { const k = p.program || 'Not given'; programs[k] = (programs[k] || 0) + 1; });
    const ends = {};
    done.forEach((p) => { ends[p.ending] = (ends[p.ending] || 0) + 1; });
    patch($('#stats', main), [
      ['Started', plays.length], ['Finished the week', done.length], ['Wishes written', plays.reduce((a, p) => a + (p.wishesWritten || 0), 0)],
      ['Ideas shared', st.ideas.length], ['Stars given', Object.values(counts).reduce((a, b) => a + b, 0)],
    ].map(([l, n]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join('') +
      `<div class="stat wide"><span>Programs</span><p>${Object.entries(programs).map(([k, v]) => `${esc(k)} ${v}`).join(' · ') || '—'}</p>
       <span>Endings</span><p>${ENDINGS.map((e) => `${esc(e.title.split('.')[0].split(',')[0])}: ${ends[e.id] || 0}`).join(' · ')}</p></div>`);

    // Choice map: what students chose at each scene
    const pick = {};
    plays.forEach((p) => (p.path || []).forEach((s) => { pick[s] = (pick[s] || 0) + 1; }));
    patch($('#choices', main), `<h2 class="bar">Where students went</h2><p class="small muted">Share of players who chose each option at each scene.</p>
      ${sceneOrder().map((id) => {
        const sc = SCENES[id];
        const tot = sc.choices.reduce((a, c) => a + (pick[`${id}.${c.id}`] || 0), 0);
        return `<div class="cmap"><b>${esc(sc.title)}</b> <span class="small muted">${tot} player${tot === 1 ? '' : 's'}</span>
          ${sc.choices.map((c) => { const n = pick[`${id}.${c.id}`] || 0; const pc = tot ? Math.round((n / tot) * 100) : 0;
            return `<div class="rbar"><span title="${esc(c.label)}">${esc(c.label.length > 60 ? c.label.slice(0, 58) + '…' : c.label)}</span><i style="width:${pc}%;background:${ROLES[c.role].color}"></i><b>${pc}%</b></div>`; }).join('')}</div>`;
      }).join('')}`);

    const rt = {};
    plays.forEach((p) => Object.entries(p.roles || {}).forEach(([k, v]) => { rt[k] = (rt[k] || 0) + v; }));
    const rmax = Math.max(1, ...Object.values(rt));
    const byScene = {};
    st.ideas.forEach((i) => { byScene[i.scene] = (byScene[i.scene] || 0) + 1; });
    patch($('#roles', main), `<h2 class="bar">CHW roles used</h2>
      ${Object.entries(ROLES).map(([k, r]) => `<div class="rbar"><span>${esc(r.label)}</span><i style="width:${((rt[k] || 0) / rmax) * 100}%;background:${r.color}"></i><b>${rt[k] || 0}</b></div>`).join('')}
      <hr/><h2 class="bar">Ideas by barrier</h2>
      ${Object.values(SCENES).filter((s) => s.wish).map((s) => `<p class="small"><b>${byScene[Object.keys(SCENES).find((k) => SCENES[k] === s)] || 0}</b> · ${esc(s.wish.barrier)}</p>`).join('')}
      <p class="small"><b>${byScene.free || 0}</b> · Open ideas</p>`);

    const withVotes = st.ideas.filter((i) => !i.hidden).map((i) => ({ ...i, votes: counts[i.id] || 0 }));
    patch($('#map', main), `<h2 class="bar">Idea landscape</h2>${landscapeSVG(withVotes, { size: 700 })}`);
    const sorted = [...st.ideas].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0) || (b.at || 0) - (a.at || 0));
    patch($('#ideas', main), `<h2 class="bar">Ideas (${st.ideas.length})</h2><p class="small muted">Hide anything off-topic or inappropriate; hidden ideas disappear for students and from the Kumu export.</p>
      <div class="idea-list tall">${sorted.map((i) => {
        const p = PILLARS.find((x) => x.id === i.pillar) || PILLARS[5];
        return `<div class="idea ${i.hidden ? 'hidden' : ''}" style="border-left-color:${p.color}">
          <div class="dec-top"><b>${esc(i.title)}</b><span class="small">★ ${counts[i.id] || 0}</span></div>
          <p>${esc(i.what)}</p>
          ${i.wish && i.wish !== i.what ? `<p class="small muted">Original wish: ${esc(i.wish)}</p>` : ''}
          <span class="small" style="color:${p.color}">${esc(p.label)}</span> · <span class="small muted">${esc(HORIZONS.find((h) => h.id === i.horizon)?.label || '')} · ${esc((i.tech || []).join(', '))}</span>
          <div><button class="btn ghost small" data-hide="${i.id}" data-val="${i.hidden ? '' : '1'}">${i.hidden ? 'Unhide' : 'Hide'}</button></div>
        </div>`;
      }).join('') || '<p class="muted">No ideas yet.</p>'}</div>`);
  }

  async function onClick(e, code) {
    const a = e.target.closest('[data-act]')?.dataset.act;
    const hide = e.target.closest('[data-hide]');
    const counts = tally(st.votes);
    try {
      if (hide) await be.setIdeaHidden(code, hide.dataset.hide, !!hide.dataset.val);
      else if (a === 'copy') { await navigator.clipboard.writeText(`${location.origin}${location.pathname}${location.search}#/play/${code}`); toast('Student link copied'); }
      else if (a === 'toggle') await be.updateCohort(code, { open: !st.cohort.open });
      else if (a === 'csv') download(`chw-ideas-${code}.csv`, ideasCSV(st.ideas, counts));
      else if (a === 'kumu') {
        download(`kumu-elements-${code}.csv`, kumuElementsCSV(st.ideas, counts));
        setTimeout(() => download(`kumu-connections-${code}.csv`, kumuConnectionsCSV(st.ideas)), 400);
        toast('Two files: import elements first, then connections');
      } else if (a === 'new') { localStorage.removeItem(LAST); location.hash = '#/host'; location.reload(); }
    } catch (err) { toast(err.message, 'bad'); }
  }

  return () => unsubs.forEach((u) => u());
}
