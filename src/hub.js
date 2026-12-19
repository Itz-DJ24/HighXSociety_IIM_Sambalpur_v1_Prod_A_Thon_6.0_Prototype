import { STORY, SCREENS, ROLE_SCREENS } from './screens-info.js';

const card = (role, title, who, desc, keys) => `
  <section class="role-card">
    <div class="rc-h"><span class="rc-tag">${title}</span></div>
    <div class="rc-who">${who}</div>
    <p>${desc}</p>
    <div class="rc-links">${keys.map(k => `<a href="#/${k}"><b>${SCREENS[k].code}</b> ${SCREENS[k].title}</a>`).join('')}</div>
  </section>`;

export function hubHTML(state) {
  const n = STORY.filter(s => s.done(state)).length;
  const next = STORY.find(s => !s.done(state));
  const steps = STORY.map((s, i) => {
    const ok = s.done(state);
    return `<li class="${ok ? 'ok' : ''} ${next && next.id === s.id ? 'next' : ''}">
      <span class="num">${ok ? '✓' : i + 1}</span>
      <div><a href="#/${s.go}">${s.title}</a><div class="how">${s.how}</div></div></li>`;
  }).join('');
  return `
  <header class="hero">
    <div class="eyebrow">PROD-A-THON · PRODEXPO 6.0 · TEAM HIGHXSOCIETY, IIM SAMBALPUR</div>
    <h1>The trucker is already digital.<br><em>The freight isn't.</em></h1>
    <p class="lede">Bharosa gives a small fleet owner a record he owns, built from FASTag, Vahan and Sarathi data with his consent. Shippers can book him <b>directly</b>, a lending partner can pay him <b>at delivery</b>, and the record finds him a <b>return load</b>. The local agent stays in the loop and gets paid for it.</p>
    <div class="hero-cta">
      <a class="btn-primary" href="#/${next ? next.go : 'Main'}">${n === 0 ? 'Start the 2-minute story' : next ? 'Continue the story' : 'Explore freely'} →</a>
      <a class="btn-ghost" href="#/Landing">See the public site</a>
    </div>
    <div class="disclaimer">Working prototype. Every name and number is <b>demo data</b>. Figures marked "Illustrative" are Round 2 hypotheses. Actions are shared across roles in this browser only.</div>
  </header>

  <section class="story">
    <div class="story-h"><h2>The story, in 7 taps</h2><div class="bar"><i style="width:${(n / STORY.length) * 100}%"></i></div><span>${n}/${STORY.length}</span></div>
    <ol>${steps}</ol>
  </section>

  <div class="roles-grid">
    ${card('operator', 'Truck operator · phone', 'Harpreet Singh, Singh Roadlines · Ludhiana · 3 trucks', 'P1 record, P2 paid at delivery, P3 return loads, P4 ETA-risk copilot.', ROLE_SCREENS.operator)}
    ${card('shipper', 'Shipper · laptop and phone', 'Shree Ganesh Polymers · Kanpur', 'Book verified operators directly, see the proof, e-sign delivery.', ROLE_SCREENS.shipper)}
    ${card('agent', 'Agent · phone and laptop', 'Mohan Transport Co. · Transport Nagar, Ludhiana', 'A channel, not a casualty: co-broker share plus an exception-desk fee.', ROLE_SCREENS.agent)}
    ${card('lender', 'Lending partner · laptop', 'Partner NBFC (placeholder)', 'Payouts backed by a signed POD and a FASTag-matched trip.', ROLE_SCREENS.lender)}
  </div>

  <footer class="hub-foot">
    <div><b>How it's built:</b> 16 screens from the team's mockups, wired with one shared demo state. No backend, no real operator data, no tracking.</div>
    <div>Team HighXSociety · Divjot Singh &amp; Sanskriti Arya · IIM Sambalpur</div>
  </footer>`;
}
