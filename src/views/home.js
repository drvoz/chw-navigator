import { header, $ } from '../ui.js';
import { CLIENT, CHW } from '../scenario.js';

export function renderHome(app) {
  app.innerHTML = `${header()}
  <main class="home">
    <section class="hero">
      <span class="eyebrow light">UICOMP · EQUIMED · UMED · CHW OF THE FUTURE</span>
      <h1>Spend a week as a community health worker.</h1>
      <p>You are ${CHW.name}. Your new client is ${CLIENT.name.split(' ')[0]}: ${CLIENT.summary.split('.')[0].toLowerCase()}. Make the calls a CHW makes every day, notice what gets in the way, then design the tools and changes that would help. About 15 minutes, on your own, anonymous.</p>
    </section>
    <section class="home-cards">
      <form class="card join-card" id="join">
        <h2 class="bar">Start</h2>
        <label>Cohort code<input id="code" maxlength="5" autocomplete="off" placeholder="e.g. K7P2Q" required /></label>
        <button class="btn primary" type="submit">Begin</button>
      </form>
      <a class="card link-card" href="#/host"><h2 class="bar">Facilitator console</h2><p>Create a cohort, watch where students go, moderate ideas, and export to Kumu.</p></a>
      <form class="card link-card" id="board"><h2 class="bar">Projector</h2>
        <label>Cohort code<input id="bcode" maxlength="5" autocomplete="off" required /></label>
        <button class="btn" type="submit">Show idea landscape</button></form>
    </section>
  </main>`;
  $('#join').onsubmit = (e) => { e.preventDefault(); location.hash = `#/play/${$('#code').value.trim().toUpperCase()}`; };
  $('#board').onsubmit = (e) => { e.preventDefault(); location.hash = `#/board/${$('#bcode').value.trim().toUpperCase()}`; };
  $('#code').focus();
}
