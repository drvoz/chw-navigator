import { esc, $, patch, tally } from '../ui.js';
import { PILLARS } from '../scenario.js';
import { landscapeSVG } from '../landscape.js';

export function renderBoard(app, be, code) {
  const st = { cohort: undefined, ideas: [], votes: {}, plays: {} };
  app.innerHTML = `<main class="board" id="main"></main>`;
  const main = $('#main', app);
  const unsubs = [];
  be.signInStudent().then(() => {
    unsubs.push(be.watchCohort(code, (c) => { st.cohort = c; render(); }));
    unsubs.push(be.watchIdeas(code, (i) => { st.ideas = i || []; render(); }));
    unsubs.push(be.watchVotes(code, (v) => { st.votes = v || {}; render(); }));
  });

  function render() {
    if (st.cohort === undefined) return;
    if (!st.cohort) return patch(main, `<h1>No cohort ${esc(code)}</h1>`);
    const counts = tally(st.votes);
    const ideas = st.ideas.filter((i) => !i.hidden).map((i) => ({ ...i, votes: counts[i.id] || 0 }));
    const top = [...ideas].sort((a, b) => b.votes - a.votes || (b.at || 0) - (a.at || 0)).slice(0, 8);
    const joinUrl = `${location.origin}${location.pathname}${location.search}`;
    patch(main, `
      <header class="board-head">
        <div><span class="eyebrow light">UICOMP · CHW NAVIGATOR · ${esc(st.cohort.name)}</span><h1>The CHW of the future, imagined by you</h1></div>
        <div class="board-join small-join"><span>Play at <b>${esc(joinUrl)}</b></span><b class="big-code">${esc(code)}</b></div>
      </header>
      <div class="board-grid">
        <div class="board-map">${landscapeSVG(ideas, { size: 820, dark: true, labelTop: 10 })}</div>
        <div><h2 class="board-sub">${ideas.length} ideas · most starred</h2>
          <ol class="board-list">${top.map((i, k) => { const p = PILLARS.find((x) => x.id === i.pillar) || PILLARS[5]; return `
            <li style="grid-template-columns:3rem 1fr 4rem"><span class="rank">${k + 1}</span>
              <div class="bname"><b style="font-size:1.25rem">${esc(i.title)}</b><span class="small" style="color:${p.color === '#6E6259' ? '#d9d3cc' : p.color};filter:brightness(1.6)">${esc(p.label)}</span></div>
              <span class="bscore" style="font-size:1.8rem">★${i.votes}</span></li>`; }).join('')}</ol></div>
      </div>`);
  }
  return () => unsubs.forEach((u) => u());
}
