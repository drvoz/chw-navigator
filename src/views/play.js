import { esc, $, patch, header, toast, tally } from '../ui.js';
import { CHW, CLIENT, ROLES, METERS, SCENES, PILLARS, HORIZONS, TECH_TAGS, DEBRIEF } from '../scenario.js';
import { newRun, applyChoice, ending, roleTally, wishesSeen } from '../engine.js';
import { landscapeSVG } from '../landscape.js';

const USERS = ['CHW', 'Client & family', 'Supervisor', 'Clinician', 'Community organization'];
const MAX_VOTES = 5;

export function renderPlay(app, be, code) {
  const KEY = `chw-navigator:run:${code}`;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  let S = load() || { stage: 'intro', run: newRun(), program: '', year: '', cards: null, submitted: [] };
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));
  const st = { cohort: undefined, ideas: [], votes: {} };
  const unsubs = [];

  app.innerHTML = `${header(`<span class="code-chip">Cohort ${esc(code)}</span>`)}<main id="main"><p class="muted center">Connecting…</p></main>`;
  const main = $('#main', app);

  be.signInStudent().then(() => {
    unsubs.push(be.watchCohort(code, (c) => { st.cohort = c; render(); }, fail));
    unsubs.push(be.watchIdeas(code, (i) => { st.ideas = i || []; if (S.stage === 'landscape') render(); }));
    unsubs.push(be.watchVotes(code, (v) => { st.votes = v || {}; if (S.stage === 'landscape') render(); }));
  }).catch(fail);

  function fail(e) {
    console.error(e);
    main.innerHTML = `<div class="card narrow"><h2 class="bar">Can't connect</h2><p>${esc(e.message || e)}</p><a class="btn" href="#/">Back</a></div>`;
  }
  const go = (stage) => { S.stage = stage; save(); main.__html = null; main.dataset.sig = ''; render(); window.scrollTo(0, 0); };

  function render() {
    if (st.cohort === undefined) return;
    if (st.cohort === null) return patch(main, `<div class="card narrow"><h2 class="bar">No cohort "${esc(code)}"</h2><p>Check the code your course director shared.</p><a class="btn" href="#/">Back</a></div>`);
    // Live updates only redraw the landscape; other screens redraw on navigation so typing is never lost.
    const sig = `${S.stage}:${S.run.scene}:${S.run.path.length}`;
    if (S.stage !== 'landscape' && main.dataset.sig === sig) return;
    main.dataset.sig = sig;
    ({ intro, scene: sceneView, result, end: endView, ideas: ideasView, landscape: landscapeView })[S.stage]?.();
  }

  // ---------- meters sidebar ----------
  function sidebar() {
    const r = S.run;
    const t = roleTally(r.path);
    const used = Object.entries(t).filter(([, n]) => n);
    return `<aside id="side"><div class="card">
      <span class="mini">${esc(CHW.name)}’s week with ${esc(CLIENT.name.split(' ')[0])}</span>
      ${Object.entries(METERS).map(([k, m]) => `
        <div class="meter-label"><span>${esc(m.label)}</span><b>${r.meters[k]}</b></div>
        <div class="meter" title="${esc(m.help)}"><i class="${r.meters[k] >= 60 ? 'good' : r.meters[k] >= 35 ? 'warn' : 'bad'}" style="width:${r.meters[k]}%"></i></div>`).join('')}
      <hr/><span class="mini">CHW roles you’ve used</span>
      <div class="chips">${used.length ? used.map(([k, n]) => `<span class="role-chip" style="background:${ROLES[k].color}">${esc(ROLES[k].label)}${n > 1 ? ` ×${n}` : ''}</span>`).join('') : '<span class="small muted">None yet</span>'}</div>
    </div>
    <details class="card casefile"><summary>Case file</summary><p><b>${esc(CLIENT.name)}</b>: ${esc(CLIENT.summary)}</p><p><b>${esc(CHW.name)}</b>: ${esc(CHW.summary)}</p></details>
    </aside>`;
  }

  // ---------- intro ----------
  function intro() {
    patch(main, `<section class="hero">
        <span class="eyebrow light">${esc(st.cohort.name || 'CHW of the Future')}</span>
        <h1>Today, you are the community health worker.</h1>
        <p>${esc(CHW.summary)}</p>
        <p><b>Your new client:</b> ${esc(CLIENT.name)}, ${esc(CLIENT.summary)}</p>
      </section>
      <div class="card">
        <h2 class="bar">How it works</h2>
        <ol class="howto">
          <li><span class="num-circle">1</span><div><b>Make Rosa’s choices.</b><span>Each one uses a real CHW role and moves three meters: Darnell’s trust, Darnell’s stability, and your own energy.</span></div></li>
          <li><span class="num-circle">2</span><div><b>Notice what gets in the way.</b><span>At hard moments the story pauses: <i>what would have helped you right here?</i> Jot your wish down; any length is fine.</span></div></li>
          <li><span class="num-circle">3</span><div><b>Design the CHW of the future.</b><span>At the end, turn your wishes into idea cards, then see and vote on your classmates’ ideas.</span></div></li>
        </ol>
        <p class="small muted">About 15 minutes. <b>Anonymous:</b> we never ask your name, and ideas are stored without any link to you.</p>
        <div class="row2">
          <label>Program (optional)<select id="program"><option value="">Prefer not to say</option>${['EquIMED', 'UMED', 'Other'].map((p) => `<option ${S.program === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
          <label>Year (optional)<select id="year"><option value="">Prefer not to say</option>${['M1', 'M2', 'M3', 'M4', 'Other'].map((p) => `<option ${S.year === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
        </div>
        <button class="btn primary big" id="start">${S.run.path.length ? 'Continue your week ▶' : 'Start Monday ▶'}</button>
        ${S.run.path.length ? '<button class="btn ghost" id="restart">Start over</button>' : ''}
      </div>`);
    $('#start', main).onclick = () => { S.program = $('#program', main).value; S.year = $('#year', main).value; go(S.run.done ? 'end' : 'scene'); };
    $('#restart', main)?.addEventListener('click', () => { S = { ...S, run: newRun(), cards: null, submitted: [] }; go('scene'); });
  }

  // ---------- scene ----------
  function sceneView() {
    const sc = SCENES[S.run.scene];
    const w = sc.wish;
    patch(main, `<div class="play-grid"><section>
      <div class="scene-head"><span class="eyebrow red">${esc(sc.day)}</span><h1>${esc(sc.title)}</h1></div>
      <div class="card story">${sc.text.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      ${w ? `<div class="card wish"><span class="eyebrow">PAUSE · ROSA’S WISH</span>
        <p><b>${esc(w.prompt)}</b></p>
        <textarea id="wish" rows="3" maxlength="500" placeholder="A tool, a feature, a change in how things work… anything that would have helped.">${esc(S.run.wishes[w.id] || '')}</textarea>
        <span class="small muted">Optional, and saved on this device until you choose to share it at the end.</span></div>` : ''}
      <h2 class="bar">What does Rosa do?</h2>
      <div class="choices">${sc.choices.map((c) => `<button class="choice" data-c="${c.id}">
        <span class="role-chip" style="background:${ROLES[c.role].color}">${esc(ROLES[c.role].label)}</span><span>${esc(c.label)}</span></button>`).join('')}</div>
      </section>${sidebar()}</div>`);
    $('#wish', main)?.addEventListener('input', (e) => { S.run.wishes[w.id] = e.target.value; save(); });
    main.querySelectorAll('.choice').forEach((b) => b.onclick = () => {
      if (w) S.run.wishes[w.id] = $('#wish', main).value.trim();
      const wishes = S.run.wishes;
      S.run = { ...applyChoice(S.run, b.dataset.c), wishes };
      be.savePlay(code, playRecord()).catch(() => {});
      go('result');
    });
  }

  // ---------- result ----------
  function result() {
    const l = S.run.last;
    const fx = Object.entries(l.fx).map(([k, v]) => `<span class="fx ${v >= 0 ? 'up' : 'down'}">${esc(METERS[k].label)} ${v > 0 ? '+' : ''}${v}</span>`).join('');
    patch(main, `<div class="play-grid"><section>
      <div class="scene-head"><span class="eyebrow red">${esc(l.title)}</span><h1>What happened</h1></div>
      <div class="card story"><p class="small muted">You chose: ${esc(l.label)}</p><p>${esc(l.result)}</p>
        <div class="fxrow"><span class="role-chip" style="background:${ROLES[l.role].color}">${esc(ROLES[l.role].label)}</span>${fx}</div></div>
      <button class="btn primary big" id="next">${S.run.done ? 'See how the month ended ▶' : 'Continue ▶'}</button>
      </section>${sidebar()}</div>`);
    $('#next', main).onclick = () => go(S.run.done ? 'end' : 'scene');
  }

  // ---------- ending ----------
  function endView() {
    const e = ending(S.run.meters);
    const t = roleTally(S.run.path);
    const max = Math.max(1, ...Object.values(t));
    const wishes = wishesSeen(S.run).filter((w) => (S.run.wishes[w.id] || '').trim());
    patch(main, `<div class="card result-card ${e.id === 'thriving' ? 'win' : ''}">
        <span class="eyebrow">DAY 30</span><h2>${esc(e.title)}</h2><p>${esc(e.body)}</p>
        <div class="stat-row big">${Object.entries(METERS).map(([k, m]) => `<div><b>${S.run.meters[k]}</b><span>${esc(m.label)}</span></div>`).join('')}</div>
      </div>
      <div class="two-col">
        <div class="card"><h2 class="bar">The CHW roles you used</h2>
          ${Object.entries(ROLES).map(([k, r]) => `<div class="rbar"><span>${esc(r.label)}</span><i style="width:${(t[k] / max) * 100}%;background:${r.color}"></i><b>${t[k]}</b></div>`).join('')}
          <p class="small muted">The ten roles come from the national CHW Core Consensus (C3) Project. Which ones did you never use, and why?</p></div>
        <div class="card"><h2 class="bar">What this week shows</h2><ul>${DEBRIEF.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>
      </div>
      <div class="card mission"><span class="eyebrow">NOW DESIGN THE CHW OF THE FUTURE</span>
        <h2>${wishes.length ? `You made ${wishes.length} wish${wishes.length > 1 ? 'es' : ''} along the way.` : 'You didn’t write any wishes. You can still add ideas.'}</h2>
        <p style="color:#dfe6f3">Turn them into idea cards so they join the cohort’s idea landscape and feed the CHW of the Future summit’s research agenda.</p>
        <button class="btn primary big inverse" id="toideas">Build my idea cards ▶</button></div>`);
    $('#toideas', main).onclick = () => {
      if (!S.cards) {
        S.cards = wishes.map((w) => ({ key: w.id, scene: w.scene, barrier: w.barrier, wish: S.run.wishes[w.id], title: '', what: S.run.wishes[w.id], pillar: '', horizon: '', users: ['CHW'], tech: [] }));
        if (!S.cards.length) S.cards.push(blankCard());
      }
      go('ideas');
    };
  }

  const blankCard = () => ({ key: 'free-' + Math.random().toString(36).slice(2, 7), scene: 'free', barrier: '', wish: '', title: '', what: '', pillar: '', horizon: '', users: ['CHW'], tech: [] });

  // ---------- idea cards ----------
  function ideasView() {
    const cards = S.cards.filter((c) => !S.submitted.includes(c.key));
    const sent = S.submitted.length;
    main.__html = null;
    main.innerHTML = `<div class="scene-head"><span class="eyebrow red">IDEA CARDS</span><h1>Design the CHW of the future</h1>
      <p>Give each idea a short name, say what it does, and place it on the map: which pillar of the CHW of the future it strengthens, and how far off it is. Be bold. Moonshots are welcome.</p></div>
      ${sent ? `<p class="lock">✓ ${sent} idea${sent > 1 ? 's' : ''} shared</p>` : ''}
      <form id="cards">${cards.map((c, i) => cardForm(c, i)).join('')}</form>
      <div class="actions-row">
        <button class="btn ghost" id="add">+ Add another idea</button>
        ${cards.length ? '<button class="btn primary big" id="submit">Share my ideas anonymously ▶</button>' : ''}
        <button class="btn" id="skip">${cards.length ? 'Skip to the idea landscape' : 'See the idea landscape ▶'}</button>
      </div>`;
    const f = $('#cards', main);
    f.oninput = f.onchange = () => { readCards(cards); save(); };
    f.onclick = (e) => {
      const rm = e.target.closest('[data-rm]');
      if (rm) { S.cards = S.cards.filter((c) => c.key !== rm.dataset.rm); save(); ideasView(); }
    };
    $('#add', main).onclick = () => { readCards(cards); S.cards.push(blankCard()); save(); ideasView(); };
    $('#skip', main).onclick = () => go('landscape');
    $('#submit', main)?.addEventListener('click', async () => {
      readCards(cards);
      const bad = cards.find((c) => !c.title.trim() || !c.what.trim() || !c.pillar || !c.horizon);
      if (bad) { toast('Each card needs a name, what it does, a pillar, and a horizon.', 'bad'); return; }
      const btn = $('#submit', main); btn.disabled = true; btn.textContent = 'Sharing…';
      try {
        for (const c of cards) {
          await be.submitIdea(code, {
            title: c.title.trim().slice(0, 70), what: c.what.trim().slice(0, 400), barrier: (c.barrier || '').slice(0, 160),
            wish: (c.wish || '').slice(0, 500), scene: c.scene, pillar: c.pillar, horizon: c.horizon, users: c.users, tech: c.tech,
          });
          S.submitted.push(c.key); save();
        }
        be.savePlay(code, playRecord()).catch(() => {});
        toast('Thank you! Your ideas are on the map.');
        go('landscape');
      } catch (e) { toast(e.message, 'bad'); btn.disabled = false; btn.textContent = 'Share my ideas anonymously ▶'; }
    });
  }

  function cardForm(c, i) {
    const ctx = c.scene !== 'free' ? `<p class="small muted">From <b>${esc(SCENES[c.scene]?.title)}</b>: ${esc(c.barrier)}</p>` : '<p class="small muted">Open idea: anything that would help CHWs and the people they serve.</p>';
    return `<fieldset class="card ideacard" data-key="${c.key}">
      <div class="dec-top"><span class="eyebrow">IDEA ${i + 1}</span><button type="button" class="btn ghost small" data-rm="${c.key}">Remove</button></div>
      ${ctx}
      <label>Name your idea<input name="title" maxlength="70" placeholder="e.g. Pill-bag scanner" value="${esc(c.title)}" /></label>
      <label>What does it do? Who uses it?<textarea name="what" rows="3" maxlength="400">${esc(c.what)}</textarea></label>
      <div class="pickrow"><span class="legend">Which pillar does it strengthen?</span>${PILLARS.map((p) => `<label class="pill-pick ${c.pillar === p.id ? 'on' : ''}" style="--c:${p.color}"><input type="radio" name="pillar-${c.key}" value="${p.id}" ${c.pillar === p.id ? 'checked' : ''}/>${esc(p.label)}</label>`).join('')}</div>
      <div class="pickrow"><span class="legend">How far off is it?</span>${HORIZONS.map((h) => `<label class="pill-pick ${c.horizon === h.id ? 'on' : ''}" style="--c:#001e62"><input type="radio" name="horizon-${c.key}" value="${h.id}" ${c.horizon === h.id ? 'checked' : ''}/>${esc(h.label)}</label>`).join('')}</div>
      <div class="pickrow"><span class="legend">Who would use it?</span>${USERS.map((u) => `<label class="pill-pick ${c.users.includes(u) ? 'on' : ''}" style="--c:#4c6291"><input type="checkbox" name="users" value="${esc(u)}" ${c.users.includes(u) ? 'checked' : ''}/>${esc(u)}</label>`).join('')}</div>
      <div class="pickrow"><span class="legend">What kind of idea? (any)</span>${TECH_TAGS.map((u) => `<label class="pill-pick ${c.tech.includes(u) ? 'on' : ''}" style="--c:#1f8fa8"><input type="checkbox" name="tech" value="${esc(u)}" ${c.tech.includes(u) ? 'checked' : ''}/>${esc(u)}</label>`).join('')}</div>
    </fieldset>`;
  }

  function readCards(cards) {
    for (const c of cards) {
      const fs = main.querySelector(`fieldset[data-key="${c.key}"]`);
      if (!fs) continue;
      c.title = fs.querySelector('[name=title]').value;
      c.what = fs.querySelector('[name=what]').value;
      c.pillar = fs.querySelector(`[name="pillar-${c.key}"]:checked`)?.value || '';
      c.horizon = fs.querySelector(`[name="horizon-${c.key}"]:checked`)?.value || '';
      c.users = [...fs.querySelectorAll('[name=users]:checked')].map((x) => x.value);
      c.tech = [...fs.querySelectorAll('[name=tech]:checked')].map((x) => x.value);
      fs.querySelectorAll('.pill-pick').forEach((l) => l.classList.toggle('on', l.querySelector('input').checked));
    }
  }

  // ---------- landscape + voting ----------
  function landscapeView() {
    const ideas = st.ideas.filter((i) => !i.hidden);
    const counts = tally(st.votes);
    const mine = st.votes[be.user()?.uid]?.ideas || [];
    const withVotes = ideas.map((i) => ({ ...i, votes: counts[i.id] || 0 }));
    const sorted = [...withVotes].sort((a, b) => b.votes - a.votes || (b.at || 0) - (a.at || 0));
    patch(main, `<div class="scene-head"><span class="eyebrow red">${esc(st.cohort.name || '')}</span><h1>The idea landscape</h1>
      <p>${ideas.length} idea${ideas.length === 1 ? '' : 's'} from your cohort so far. Star up to ${MAX_VOTES} you’d most want to see built. <b>${mine.length}/${MAX_VOTES} stars used.</b></p></div>
      <div class="two-col land">
        <div class="card map">${landscapeSVG(withVotes, { size: 760 })}
          <p class="small muted center">Sectors are the five pillars of the CHW of the future (plus wildcards); rings run from “could exist now” at the center to moonshots at the edge. Bigger dots have more stars.</p></div>
        <div class="idea-list">${sorted.map((i) => {
          const p = PILLARS.find((x) => x.id === i.pillar) || PILLARS[5];
          const on = mine.includes(i.id);
          return `<div class="idea" style="border-left-color:${p.color}">
            <div class="dec-top"><b>${esc(i.title)}</b><button class="star ${on ? 'on' : ''}" data-v="${i.id}" ${!on && mine.length >= MAX_VOTES ? 'disabled' : ''}>★ ${i.votes}</button></div>
            <p>${esc(i.what)}</p>
            <span class="small" style="color:${p.color}">${esc(p.label)}</span> · <span class="small muted">${esc(HORIZONS.find((h) => h.id === i.horizon)?.label || '')}${i.scene !== 'free' && SCENES[i.scene] ? ` · sparked by “${esc(SCENES[i.scene].title)}”` : ''}</span>
          </div>`;
        }).join('') || '<p class="muted">No ideas yet. Be the first.</p>'}</div>
      </div>
      <div class="actions-row"><button class="btn ghost" id="more">+ Add more ideas</button><button class="btn ghost" id="again">Play the week again</button></div>`);
    main.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => {
      const id = b.dataset.v;
      const next = mine.includes(id) ? mine.filter((x) => x !== id) : [...mine, id].slice(0, MAX_VOTES);
      be.saveVotes(code, next).catch((e) => toast(e.message, 'bad'));
    });
    $('#more', main).onclick = () => { S.cards = [...(S.cards || []), blankCard()]; go('ideas'); };
    $('#again', main).onclick = () => { S = { ...S, run: newRun(), cards: null }; go('scene'); };
  }

  function playRecord() {
    const r = S.run;
    return {
      path: r.path.map((p) => `${p.scene}.${p.choice}`), roles: roleTally(r.path), meters: r.meters,
      ending: r.done ? ending(r.meters).id : null, completed: r.done,
      wishesWritten: Object.values(r.wishes).filter((w) => (w || '').trim()).length,
      ideasShared: S.submitted.length, program: S.program || null, year: S.year || null,
    };
  }

  return () => unsubs.forEach((u) => u());
}
