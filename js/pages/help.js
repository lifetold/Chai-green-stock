// Help: how to use the app for the job of the person signed in, plus their downloadable PDF guide.
// Admin can also look at every other job's guide.
import { state, html, isAdmin } from '../lib.js';
import { HELP, ROLE_NAMES, GUIDE_FILE } from '../help-content.js';

export async function render(main) {
  let role = state.profile.role;
  const draw = () => {
    const sections = HELP.filter(s => s.who.includes(role));
    main.innerHTML = html`
      <div class="page-head"><div><h1>How to use the app</h1>
        <p class="muted">Instructions for: <b>${ROLE_NAMES[role] || 'your job'}</b>. Tap a question to open the steps.</p></div>
        <div class="btn-row">
          <a class="btn primary" href="${GUIDE_FILE(role)}" download="Chai Green guide - ${ROLE_NAMES[role]}.pdf">⬇ Download this guide (PDF)</a>
          ${isAdmin() ? html`<select data-role style="width:auto" aria-label="Show the guide for">
            ${Object.entries(ROLE_NAMES).map(([k, l]) => html`<option value="${k}" ${k === role ? 'selected' : ''}>Guide for: ${l}</option>`)}</select>` : ''}</div></div>
      ${sections.map(s => html`<section class="card help-section"><h2>${s.title}</h2>
        ${s.topics.map(t => html`<details class="help-topic"><summary>${t.q}</summary>
          <ol>${t.steps.map(x => html`<li>${x}</li>`)}</ol></details>`)}</section>`)}`;
    const pick = main.querySelector('[data-role]');
    if (pick) pick.onchange = () => { role = pick.value; draw(); };
  };
  draw();
}
