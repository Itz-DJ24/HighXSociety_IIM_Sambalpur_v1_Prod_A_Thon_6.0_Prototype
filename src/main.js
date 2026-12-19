import './style.css';
import meta from './screens/meta.json';
import { SCREENS, ROLES, ROLE_SCREENS, STORY } from './screens-info.js';
import { hubHTML } from './hub.js';

const raw = import.meta.glob('./screens/*.html', { query: '?raw', import: 'default', eager: true });
const TPL = {};
for (const [path, html] of Object.entries(raw)) TPL[path.match(/\/(\w+)\.html$/)[1]] = html;

// ---------- demo state (shared by every role, kept in this browser) ----------
const KEY = 'bharosa-demo-v1';
const DEFAULTS = {
  onboarded: false, consent: true, consentWithdrawnOnce: false,
  etaRequest: 'none', // none | sent | approved
  podSigned: false, loadBooked: false, countered: false,
  caseTaken: false, relayFound: false, bookedDirect: null,
  slotApproved: false, bhatiaReviewed: false,
};
let state = load();
function load() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS }; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage off: state lives in memory */ } }
function set(patch) { state = { ...state, ...patch }; save(); render(); }

const R = '<span class="inr">₹</span>';
const SECOND_BOOKING = { 'Singh Roadlines': 44500, 'Yadav Carriers': 42900, 'Bhatia Logistics': 41000 };

// ---------- small DOM helpers ----------
const norm = t => t.replace(/\s+/g, ' ').trim();
function all(root, sel, text) { return [...root.querySelectorAll(sel)].filter(e => norm(e.textContent).includes(text)); }
function one(root, sel, text) {
  const m = all(root, sel, text);
  if (!m.length) { console.warn('[bharosa] not found:', sel, text); return null; }
  return m.reduce((a, b) => (a.textContent.length < b.textContent.length ? a : b));
}
function on(el, fn) {
  if (!el) return;
  el.style.cursor = 'pointer';
  el.addEventListener('click', e => { e.preventDefault(); fn(e); });
}
function done(el, html) {
  if (!el) return;
  el.innerHTML = html;
  el.classList.add('is-done');
  el.removeAttribute('href');
  if (el.tagName === 'BUTTON') el.disabled = true;
}
function off(el, html) {
  if (!el) return;
  el.innerHTML = html;
  el.classList.add('is-off');
  el.removeAttribute('href');
  if (el.tagName === 'BUTTON') el.disabled = true;
}
function rowOf(root, id) {
  const s = [...root.querySelectorAll('span')].find(e => norm(e.textContent) === id);
  return s ? s.parentElement : null;
}
function pill(el, text, kind) {
  if (!el) return;
  el.textContent = text;
  const c = { ok: ['#0F5C5A', '#D8EBE8'], warn: ['#8A5A00', '#FBF1DE'], bad: ['#B5452E', '#FBEDEA'], mute: ['#5B6770', '#EEF2F2'] }[kind];
  el.style.color = c[0]; el.style.background = c[1];
}
function setNum(el, from, to) { if (el) el.innerHTML = el.innerHTML.replace(from, to); }

// ---------- toast ----------
let toastTimer;
function toast(msg, action) {
  const t = document.getElementById('toast');
  t.innerHTML = `<span>${msg}</span>` + (action ? `<a href="#/${action.go}">${action.label} →</a>` : '');
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), action ? 7000 : 4500);
}

// ---------- per-screen behaviour ----------
const PATCH = {
  Onboard(root) {
    on(one(root, 'a', 'Allow'), () => { set({ onboarded: true, consent: true }); toast('Consent recorded. Your record is being built from FASTag, Vahan and Sarathi.'); go('Main'); });
    on(one(root, 'button', 'Not now'), () => toast('No problem. Nothing is read or shared until you allow it.'));
    on(root.querySelector('button[aria-label="Record voice note"]'), () => toast('Voice notes work in Hindi and Punjabi. (Not recorded in this demo.)'));
  },

  Main(root) {
    const badge = one(root, 'span', 'Verified · Level 3');
    const share = one(root, 'a', 'Share my record');
    if (!state.consent) {
      pill(badge, 'Paused · consent off', 'mute');
      off(share, 'Record paused');
    }
    const loads = root.querySelector('a[href="#/ReturnLoads"]');
    if (state.loadBooked && loads) {
      loads.children[0].textContent = '✓';
      loads.children[1].textContent = 'Return load';
      loads.children[2].textContent = 'Nagpur → Ludhiana booked';
    }
    const pay = root.querySelector('a[href="#/PayPOD"]');
    if (pay) {
      if (!state.podSigned) { pay.children[1].textContent = 'Pay at delivery'; pay.children[2].textContent = 'waiting for e-sign'; }
      else { pay.children[1].textContent = 'Paid today'; pay.children[2].textContent = 'in your bank, 4:52 PM'; }
    }
    const sub = one(root, 'div', 'Delivered at Okhla');
    const podRow = sub && sub.parentElement.parentElement;
    if (podRow) {
      const p = podRow.querySelector(':scope > span');
      if (!state.podSigned) { sub.textContent = 'Delivered at Okhla, Delhi · POD pending'; pill(p, 'Awaiting e-sign', 'warn'); }
      else { pill(p, 'Paid ✓', 'ok'); }
      podRow.style.cursor = 'pointer';
      podRow.addEventListener('click', () => go('PayPOD'));
    }
    const trip = root.querySelector('a[href="#/Trip"]');
    if (trip && state.etaRequest === 'approved') { const l = one(trip, 'div', 'ETA tomorrow'); if (l) l.textContent = 'ETA 6:10 PM · slot now 6:30 ✓'; }
    on(root.querySelector('button[aria-label="Notifications"]'), () => {
      const n = [];
      if (!state.podSigned) n.push('PB10 HK 1180 delivered. Waiting for the consignee\'s e-sign.');
      else n.push('₹45,310 paid to ••4417 for PB10 HK 1180.');
      if (state.bookedDirect === 'Singh Roadlines') n.push('New direct booking from Shree Ganesh Polymers.');
      n.push('3 return loads at Nagpur for PB10 GX 4521.');
      toast(n.join('<br>'));
    });
  },

  Record(root) {
    const btn = one(root, 'button', 'Withdraw consent');
    const pills = all(root, 'span', 'On').filter(s => norm(s.textContent) === 'On');
    const share = one(root, 'a', 'Share record on WhatsApp');
    if (!state.consent) {
      pills.forEach(p => pill(p, 'Off', 'mute'));
      btn.textContent = 'Give consent again'; btn.style.color = '#0F5C5A';
      off(share, 'Sharing paused while consent is off');
      const top = one(root, 'span', 'Level 3'); pill(top, 'Paused', 'mute');
    }
    on(btn, () => {
      if (state.consent) {
        set({ consent: false, consentWithdrawnOnce: true });
        toast('Consent withdrawn. Shippers now see your record as paused, and no new data is read.', { go: 'OperatorProfile', label: 'See the shipper\'s view' });
      } else { set({ consent: true }); toast('Consent restored. Your record is visible again.'); }
    });
  },

  Trip(root) {
    const btn = one(root, 'button', 'Send request');
    const callAgent = one(root, 'a', 'Call agent');
    const card = btn && btn.closest('div[style*="border: 2px solid"]');
    if (state.etaRequest === 'sent') done(btn, 'Sent · waiting for the shipper…');
    if (state.etaRequest === 'approved' && card) {
      card.style.background = '#E4EFEC'; card.style.borderColor = '#0F5C5A';
      card.innerHTML = `<div style="display:flex;align-items:center;gap:12px"><span style="flex:none;width:32px;height:32px;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;color:#0F5C5A;font-weight:800">✓</span><span style="font-weight:700;font-size:14px;color:#0F5C5A">Slot moved to 6:30 PM</span></div><div style="font-size:13px;line-height:1.45;margin-top:6px">The shipper approved. The consignee's dock now expects you at 6:30 PM, so the delay costs no slot and no detention.</div>`;
    }
    on(state.etaRequest === 'none' ? btn : null, () => {
      set({ etaRequest: 'sent' });
      toast('Request sent to the shipper. Replies usually come in minutes. This demo answers in 4 seconds.');
      setTimeout(() => { if (state.etaRequest === 'sent') { set({ etaRequest: 'approved' }); toast('Shipper approved: dock slot moved to 6:30 PM.'); } }, 4000);
    });
    if (state.etaRequest !== 'approved') on(callAgent, () => toast('Calling Mohan Transport Co. (Not dialled in this demo.)', { go: 'Agent', label: 'Open the agent desk' }));
  },

  ReturnLoads(root) {
    const book = one(root, 'button', 'Book this load');
    const counter = one(root, 'button', 'Counter');
    if (state.loadBooked) { done(book, 'Booked ✓ · loads 8 PM tomorrow'); counter.style.display = 'none'; book.style.flex = '1 1 100%'; }
    else {
      if (state.countered) done(counter, `Countered ${R}43,000`);
      on(book, () => { set({ loadBooked: true }); toast('Booked: Nagpur → Ludhiana, ₹41,500, pay at delivery. The truck won\'t run back empty.'); });
      if (!state.countered) on(counter, () => { set({ countered: true }); toast('Counter sent at ₹43,000. The shipper has 30 minutes to reply.'); });
    }
    on(one(root, 'a', 'Ask agent'), () => go('Agent'));
  },

  PayPOD(root) {
    if (state.podSigned) return;
    const top = one(root, 'div', 'Paid to your bank account');
    const card = top && top.parentElement;
    if (!card) return;
    card.style.background = '#FBF1DE'; card.style.color = '#1F2A30';
    card.innerHTML = `<div style="font-size:12px;font-weight:700;letter-spacing:1px;color:#8A5A00">READY TO RELEASE</div>
      <div style="font-family:'Source Serif 4',Georgia,serif;font-size:40px;font-weight:700;margin-top:4px">${R}45,310</div>
      <div style="font-size:13px;color:#5B6770;line-height:1.45">PB10 HK 1180 is at Okhla. The money is released the moment the consignee e-signs the POD.</div>
      <a href="#/ShipperTrack" class="cta" style="display:block;margin-top:12px;background:#0F5C5A;color:#fff;border-radius:12px;padding:12px;font-weight:700;font-size:14px">Open the consignee's phone to e-sign →</a>`;
    const rel = one(root, 'div', 'Released by lending partner');
    if (rel) rel.parentElement.parentElement.style.opacity = '.4';
  },

  Payments(root) {
    if (state.podSigned) return;
    const row = one(root, 'div', 'Paid at delivery · PB10 HK 1180');
    if (!row) return;
    const amt = [...row.querySelectorAll('div,span')].find(e => norm(e.textContent).startsWith('+₹45,310'));
    if (amt) { amt.innerHTML = 'Awaiting e-sign'; amt.style.color = '#8A5A00'; amt.style.fontSize = '14px'; }
    row.style.cursor = 'pointer'; row.addEventListener('click', () => go('PayPOD'));
  },

  Agent(root) {
    const take = one(root, 'button', 'Take case');
    if (state.caseTaken) done(take, 'Taken · you\'re on it');
    else on(take, () => { set({ caseTaken: true }); toast('Case taken. The ₹250 fee is credited when the detention is cleared.', { go: 'AgentWeb', label: 'See the console' }); });
    const relay = one(root, 'button', 'Find relay truck');
    if (state.relayFound) done(relay, 'Relay found · 35 min away');
    else on(relay, () => { set({ relayFound: true }); toast('2 verified relay trucks within 40 km of Agra. The nearest is 35 minutes away.'); });
    if (state.bookedDirect === 'Singh Roadlines') setNum(one(root, 'div', '18,400'), '18,400', '19,200');
  },

  AgentWeb(root) {
    const take = one(root, 'button', 'Take case');
    if (state.caseTaken) done(take, 'Taken ✓'); else on(take, () => { set({ caseTaken: true }); toast('Case taken. Counts updated.'); });
    const relay = one(root, 'button', 'Find relay truck');
    if (state.relayFound) done(relay, 'Relay found ✓'); else on(relay, () => { set({ relayFound: true }); toast('2 verified relay trucks near Agra.'); });
    on(one(root, 'button', 'Open evidence'), () => toast('Evidence pack: POD photo, seal check and FASTag trail for BH-20391.'));
    const dir = one(root, 'div', 'Direct bookings this month')?.parentElement;
    if (dir && state.bookedDirect === 'Singh Roadlines') { setNum(dir, '>23<', '>24<'); setNum(dir, '18,400', '19,200'); dir.classList.add('flash'); }
    const exc = one(root, 'div', 'Exceptions resolved')?.parentElement;
    if (exc && state.caseTaken) { setNum(exc, '>9<', '>10<'); setNum(exc, '2,250', '2,500'); }
  },

  Shipper(root) {
    on(one(root, 'button', 'Find operators'), () => toast('3 verified operators on Kanpur → Ludhiana, ranked by on-time record.'));
    const books = all(root, 'button', 'Book direct').filter(b => norm(b.textContent) === 'Book direct');
    books.forEach(b => {
      const card = b.closest('div[style*="border-radius: 16px"]') || b.parentElement.parentElement;
      const name = Object.keys(SECOND_BOOKING).find(n => card && card.textContent.includes(n));
      if (name === 'Singh Roadlines' && !state.consent) { off(b, 'Record paused'); return; }
      if (state.bookedDirect === name) { done(b, 'Booked ✓'); return; }
      if (state.bookedDirect) { b.disabled = true; b.style.opacity = '.45'; return; }
      on(b, () => bookDirect(name));
    });
  },

  ShipperMobile(root) {
    const b = one(root, 'a', 'Book direct');
    if (!state.consent) { off(b, 'Record paused'); return; }
    if (state.bookedDirect === 'Singh Roadlines') done(b, 'Booked ✓');
    else if (!state.bookedDirect) on(b, () => bookDirect('Singh Roadlines'));
    on(one(root, 'a', 'See proof'), () => go('OperatorProfile'));
  },

  ShipperDash(root) {
    const pod = rowOf(root, 'BH-20418');
    if (pod) {
      const p = one(pod, 'span', 'Delivered · sign POD');
      if (state.podSigned) pill(p, 'Signed · operator paid', 'ok');
      pod.style.cursor = 'pointer'; pod.title = 'Open delivery';
      pod.addEventListener('click', () => go('ShipperTrack'));
    }
    if (state.bookedDirect) {
      const first = rowOf(root, 'BH-20431');
      if (first) {
        const row = first.cloneNode(true);
        const spans = row.querySelectorAll(':scope > span');
        spans[0].textContent = 'BH-20432'; spans[1].textContent = 'Kanpur → Ludhiana';
        spans[2].textContent = `${state.bookedDirect} · booked direct`;
        spans[3].innerHTML = '<span class="mini-pill">New · loads 21 Dec</span>';
        row.classList.add('flash');
        first.parentElement.insertBefore(row, first);
      }
    }
    const approve = one(root, 'button', 'Approve 6 PM');
    const card = approve && approve.closest('div[style*="#FBEDEA"]');
    if (state.slotApproved && card) {
      card.style.background = '#E4EFEC';
      card.innerHTML = `<div style="font-weight:700;font-size:15px;color:#0F5C5A">BH-20431: slot moved to 6 PM ✓</div><div style="font-size:13px;line-height:1.5;margin-top:6px">Yadav Carriers and the Ludhiana dock have been told. No detention charge.</div>`;
      const eta = one(root, 'span', 'ETA risk +2 h'); pill(eta, 'Slot 6 PM', 'ok');
    } else {
      on(approve, () => { set({ slotApproved: true }); toast('Approved. The operator and the dock are notified.'); });
      on(one(root, 'button', 'Call agent'), () => toast('Calling Mohan Transport Co. (Not dialled in this demo.)'));
    }
  },

  ShipperTrack(root) {
    const sign = one(root, 'a', 'E-sign delivery');
    if (state.podSigned) {
      done(sign, 'Signed 4:14 PM ✓ · operator paid');
      const h = one(root, 'div', 'Confirm the delivery'); if (h) h.textContent = 'Delivery confirmed';
    } else {
      on(sign, () => {
        set({ podSigned: true });
        toast('Signed. Level 3 + POD + route match means the payout is released automatically. Now on the operator\'s phone:');
        go('PayPOD');
      });
    }
    on(one(root, 'button', 'Report a shortage'), () => toast('A dispute is opened with photos attached. Mohan Transport\'s exception desk picks it up, not a bot.'));
  },

  OperatorProfile(root) {
    on(one(root, 'button', 'Download proof'), () => toast('Proof pack: 214 FASTag-matched trips, Vahan and Sarathi checks, consent log. (No file in this demo.)'));
    const book = one(root, 'a', 'Book at');
    if (!state.consent) {
      const h = root.querySelector('h1') || one(root, 'div', 'Singh Roadlines');
      const banner = document.createElement('div');
      banner.className = 'paused-banner';
      banner.innerHTML = '<strong>Record paused by the operator.</strong> Harpreet Singh has withdrawn consent, so no new data is read and you can\'t book him through his record until he allows it again. That is how the record stays his.';
      const main = root.querySelector('main') || root.firstElementChild;
      (main.children[1] ? main.insertBefore(banner, main.children[1]) : main.appendChild(banner));
      off(book, 'Booking paused');
      pill(one(root, 'span', 'Verified · Level 3'), 'Paused by operator', 'mute');
      const fas = one(root, 'span', 'consent on'); if (fas) { fas.textContent = 'consent off'; fas.style.color = '#B5452E'; }
      return;
    }
    if (state.bookedDirect === 'Singh Roadlines') done(book, 'Booked ✓');
    else if (!state.bookedDirect) on(book, () => bookDirect('Singh Roadlines'));
  },

  LenderWeb(root) {
    const pod = one(root, 'div', 'Singh Roadlines ·');
    if (pod && !state.podSigned) {
      pill(one(pod, 'span', 'Auto-released'), 'Awaiting POD', 'warn');
      const t = one(pod, 'span', '4:52 PM'); if (t) t.textContent = '—';
    } else if (pod) pod.classList.add('flash');
    const review = one(root, 'button', 'Review');
    const row = review && review.closest('div[style*="flex-wrap"]');
    if (state.bhatiaReviewed && row) { pill(one(row, 'span', 'Needs review'), 'Approved after review', 'ok'); done(review, 'Done'); }
    else on(review, () => { set({ bhatiaReviewed: true }); toast('Approved after a human check of the 6-hour route gap. Released ₹41,000 less the fee.'); });
  },

  Landing(root) {
    on(one(root, 'a', 'Sign in'), () => go('Shipper'));
  },
};

function bookDirect(name) {
  set({ bookedDirect: name });
  const agentNote = name === 'Singh Roadlines' ? ' Mohan Transport earns his ₹800 co-broker share.' : '';
  toast(`BH-20432 booked with ${name}. You pay on your usual 45-day terms.${agentNote}`, { go: name === 'Singh Roadlines' ? 'AgentWeb' : 'ShipperDash', label: name === 'Singh Roadlines' ? 'See the agent\'s console' : 'See my shipments' });
}

// ---------- shell ----------
function current() { const h = location.hash.replace(/^#\/?/, ''); return TPL[h] ? h : (h === 'story' ? 'story' : 'hub'); }
function go(name) { location.hash = '#/' + name; }

function storyProgress() {
  const n = STORY.filter(s => s.done(state)).length;
  const next = STORY.find(s => !s.done(state));
  return { n, next };
}

function infoPanel(name) {
  const s = SCREENS[name]; const role = ROLES[s.role];
  const { n, next } = storyProgress();
  const siblings = ROLE_SCREENS[s.role].map(k => `<a href="#/${k}" class="${k === name ? 'cur' : ''}"><b>${SCREENS[k].code}</b> ${SCREENS[k].title}</a>`).join('');
  return `<div class="info-role">${role.label} view · ${role.who}</div>
    <h2>${s.code} · ${s.title}</h2>
    <p>${s.what}</p>
    <div class="try"><b>Try this:</b> ${s.tryThis}</div>
    <div class="story-mini"><div class="bar"><i style="width:${(n / STORY.length) * 100}%"></i></div>
      <div>Story ${n}/${STORY.length} done${next ? ` · next: <a href="#/${next.go}">${next.title} →</a>` : ' · <a href="#/hub">all done, back to the hub →</a>'}</div></div>
    <div class="sib"><div class="sib-h">Other ${role.label.toLowerCase()} screens</div>${siblings}</div>`;
}

function topbar(name) {
  const roleOf = SCREENS[name]?.role;
  const link = (r, k, label) => `<a href="#/${k}" class="${roleOf === r ? 'on' : ''}">${label}</a>`;
  return `<a href="#/hub" class="brand"><svg width="22" height="22" viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="24" height="24" rx="7" fill="#0F5C5A"/><path d="M7 13.5l4 4 8-9" stroke="#E8A317" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Bharosa</span></a>
    <nav class="roles">${`<a href="#/hub" class="${name === 'hub' ? 'on' : ''}">Demo hub</a>`}${link('operator', 'Main', 'Operator')}${link('shipper', 'Shipper', 'Shipper')}${link('agent', 'Agent', 'Agent')}${link('lender', 'LenderWeb', 'Lender')}</nav>
    <span class="demo-chip">Working prototype · demo data</span>
    <button id="reset" type="button">Reset demo</button>`;
}

function render() {
  const name = current();
  const app = document.getElementById('app');
  const prevScroll = [...app.querySelectorAll('[data-scroll]')].map(e => e.scrollTop);
  document.getElementById('top').innerHTML = topbar(name);
  document.getElementById('reset').onclick = () => { state = { ...DEFAULTS }; save(); render(); toast('Demo reset. Every role is back to the start.'); };

  if (name === 'hub') {
    document.title = 'Bharosa · working prototype';
    app.className = 'hub';
    app.innerHTML = hubHTML(state);
    return;
  }
  const s = SCREENS[name];
  document.title = `${s.code} ${s.title} · Bharosa`;
  const phone = meta[name].phone;
  app.className = phone ? 'phone-layout' : 'web-layout';
  app.innerHTML = phone
    ? `<div class="phone-wrap"><div class="phone" id="screen">${TPL[name]}</div></div><aside class="info">${infoPanel(name)}</aside>`
    : `<details class="web-info"><summary><b>${s.code}</b> ${s.title} <span>· Try this: ${s.tryThis}</span></summary><div class="web-info-body">${infoPanel(name)}</div></details><div class="web" id="screen">${TPL[name]}</div>`;
  const screen = document.getElementById('screen');
  screen.querySelectorAll('div[style*="overflow: auto"]').forEach((e, i) => { e.dataset.scroll = i; if (prevScroll[i]) e.scrollTop = prevScroll[i]; });
  // fake form submits and dead buttons never reload the page
  screen.querySelectorAll('form').forEach(f => f.addEventListener('submit', e => e.preventDefault()));
  PATCH[name]?.(screen);
}

window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
render();
