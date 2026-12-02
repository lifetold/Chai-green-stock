// App shell: sign-in, navigation and the hash router.
import { sb, configured, state, q, loadSettings, esc, html, toast, fail, busy, isManager, isAdmin, isWarehouse, runCleanups } from './lib.js';

const ROUTES = {
  '':                () => import('./pages/dashboard.js'),
  'goods-in':        () => import('./pages/goods-in.js'),
  'dispatch':        () => import('./pages/dispatch.js'),
  'stock':           () => import('./pages/stock.js'),
  'product':         () => import('./pages/product.js'),
  'reorder':         () => import('./pages/reorder.js'),
  'purchase-orders': () => import('./pages/purchase-orders.js'),
  'invoices':        () => import('./pages/invoices.js'),
  'dispatches':      () => import('./pages/dispatches.js'),
  'stock-check':     () => import('./pages/stock-check.js'),
  'stock-take':      () => import('./pages/stock-take.js'),
  'adjust':          () => import('./pages/adjust.js'),
  'movements':       () => import('./pages/movements.js'),
  'stores':          () => import('./pages/stores.js'),
  'suppliers':       () => import('./pages/suppliers.js'),
  'settings':        () => import('./pages/settings.js'),
  'users':           () => import('./pages/users.js'),
  'checks':          () => import('./pages/checks.js'),
  'records':         () => import('./pages/records.js'),
  'safety':          () => import('./pages/safety.js'),
  'recipes':         () => import('./pages/recipes.js'),
  'manual':          () => import('./pages/manual.js'),
  'team':            () => import('./pages/team.js'),
  'check-setup':     () => import('./pages/check-setup.js'),
  'orders':          () => import('./pages/orders.js'),
  'marketing':       () => import('./pages/marketing.js'),
  'my-invoices':     () => import('./pages/my-invoices.js'),
  'help':            () => import('./pages/help.js')
};

// One menu, filtered by job. Each item: [route, icon, label, badge key, roles who see it].
// A heading is [title] and shows only if something under it is visible.
const W = ['admin', 'staff'];                  // warehouse
const HO = ['admin', 'manager'];               // head office (stores, food safety, marketing)
const SM = ['store_manager'];                  // store manager
const SHOP = ['store_manager', 'store'];       // store manager and shop tablet
const EVERYONE = ['admin', 'staff', 'manager', 'store_manager', 'store', 'inspector'];
const NAV = [
  ['Warehouse'],
  ['', '🏠', 'Warehouse home', null, W],
  ['orders', '🛒', 'Shop orders to pack', 'orders', W],
  ['goods-in', '📥', 'Stock in (delivery arrived)', null, W],
  ['dispatch', '📤', 'Stock out (send to a store)', null, W],
  ['stock-check', '✅', 'Weekly stock check', null, W],
  ['stock-take', '📋', 'Full stock take', null, W],
  ['adjust', '♻️', 'Write-off / adjust', null, W],
  ['Products & prices'],
  ['stock', '📦', 'Products & prices', null, W],
  ['reorder', '🔔', 'Reorder', 'reorder', W],
  ['purchase-orders', '🧾', 'Orders to suppliers', null, W],
  ['suppliers', '🏭', 'Suppliers', null, W],
  ['movements', '📜', 'Stock history', null, W],
  ['Paperwork'],
  ['invoices', '💷', 'Invoices', null, W],
  ['dispatches', '🚚', 'Delivery notes', null, W],
  ['My store'],
  ['checks', '✔️', "Today's checks", null, SHOP],
  ['orders', '🛒', 'Order stock', null, SM],
  ['records', '🗂️', 'Safety records', null, SHOP],
  ['recipes', '🍰', 'Recipes & allergens', null, SHOP],
  ['manual', '📘', 'Operations manual', null, SHOP],
  ['my-invoices', '🧾', 'My invoices', null, ['franchise']],
  ['team', '🧑‍🍳', 'Store team', null, SM],
  ['Inspection'],
  ['records', '🗂️', 'Food safety records', null, ['inspector']],
  ['recipes/allergens', '⚠️', 'Allergen chart', null, ['inspector']],
  ['recipes', '🍰', 'Recipes', null, ['inspector']],
  ['Stores & food safety'],
  ['safety', '🛡️', 'All stores overview', null, HO],
  ['checks', '✔️', "Today's checks", null, HO],
  ['records', '🗂️', 'Safety records', null, HO],
  ['recipes', '🍰', 'Recipes & allergens', null, HO],
  ['manual', '📘', 'Operations manual', null, HO],
  ['team', '🧑‍🍳', 'Store teams', null, HO],
  ['check-setup', '🛠️', 'Checklists', null, HO],
  ['Marketing'],
  ['marketing', '📣', 'Marketing', 'marketing', [...HO, ...SHOP]],
  ['Set up'],
  ['stores', '🏪', 'Stores', null, ['admin']],
  ['settings', '⚙️', 'Settings', null, ['admin']],
  ['users', '👥', 'Users', 'users', ['admin']],
  ['Help'],
  ['help', '❓', 'How to use the app', null, EVERYONE]
];
// Pages reached from inside other pages (not in the menu).
const EXTRA_PAGES = { admin: ['product'], staff: ['product'] };
// Where each job starts.
const HOME = { admin: '', staff: '', manager: 'safety', store_manager: 'checks', store: 'checks', inspector: 'records' };
const QUICK = {
  staff: [['', '🏠', 'Home'], ['goods-in', '📥', 'Stock in'], ['dispatch', '📤', 'Stock out'], ['orders', '🛒', 'Orders'], ['stock', '📦', 'Products']],
  manager: [['safety', '🛡️', 'Stores'], ['checks', '✔️', 'Checks'], ['records', '🗂️', 'Records'], ['marketing', '📣', 'Marketing']],
  store_manager: [['checks', '✔️', 'Checks'], ['orders', '🛒', 'Order'], ['records', '🗂️', 'Records'], ['recipes', '🍰', 'Recipes'], ['manual', '📘', 'Manual']],
  store: [['checks', '✔️', 'Checks'], ['records', '🗂️', 'Records'], ['recipes', '🍰', 'Recipes'], ['manual', '📘', 'Manual']],
  inspector: [['records', '🗂️', 'Records'], ['recipes/allergens', '⚠️', 'Allergens'], ['recipes', '🍰', 'Recipes']]
};
QUICK.admin = QUICK.staff;
const BRAND = { admin: 'Admin', staff: 'Warehouse', manager: 'Head office', store_manager: 'Stores', store: 'Stores', inspector: 'Inspection' };

// The menu for the person signed in, with empty headings removed.
function myNav() {
  const role = state.profile.role;
  const sees = roles => roles.includes(role) || (roles.includes('franchise') && state.franchise);
  const seen = new Set();
  const items = NAV.filter(n => !n[1] || (sees(n[4]) && !seen.has(n[0]) && seen.add(n[0])));
  return items.filter((n, i) => n[1] || (items[i + 1] && items[i + 1][1]));
}
// Pages this person may open.
function myPages() {
  if (state.profile.role === 'admin') return Object.keys(ROUTES);
  return [...new Set([...myNav().filter(n => n[1]).map(n => n[0].split('/')[0]), ...(EXTRA_PAGES[state.profile.role] || [])])];
}

const app = document.getElementById('app');

// ------------------------------------------------------------------ auth
async function boot() {
  if (!configured) {
    app.innerHTML = `<div class="login"><div class="logo">Chai Green Stock</div>
      <div class="notice warn">This copy isn't connected to a database yet. Put the Supabase URL and anon key
      in <code>js/config.js</code> (see README.md).</div></div>`;
    return;
  }
  const { data: { session } } = await sb.auth.getSession();
  sb.auth.onAuthStateChange((event, s) => {
    if (event === 'SIGNED_OUT') location.reload();
    if (event === 'PASSWORD_RECOVERY') showNewPassword();
    if (event === 'SIGNED_IN' && !state.user && s) start(s.user);
  });
  if (location.hash.includes('type=recovery')) return; // handled by PASSWORD_RECOVERY
  if (session) start(session.user); else showLogin();
}

function showLogin(mode = 'signin') {
  const signup = mode === 'signup';
  app.innerHTML = html`<div class="login">
    <div class="logo">Chai Green</div>
    <div class="tag">Stock &amp; warehouse</div>
    <div class="card">
      <form id="auth">
        ${signup ? html`<label>Your name<input name="name" required autocomplete="name"></label>` : ''}
        <label>Email<input name="email" type="email" required autocomplete="email"></label>
        <label>Password<input name="password" type="password" required minlength="8"
          autocomplete="${signup ? 'new-password' : 'current-password'}"></label>
        <p></p>
        <button class="btn primary big" type="submit">${signup ? 'Create account' : 'Sign in'}</button>
      </form>
      <p style="text-align:center;margin-top:1rem">
        ${signup
          ? html`Already have an account? <a href="#" data-mode="signin">Sign in</a>`
          : html`<a href="#" data-forgot>Forgotten password?</a> · <a href="#" data-mode="signup">New staff member</a>`}
      </p>
    </div></div>`;
  app.querySelectorAll('[data-mode]').forEach(a => a.onclick = e => { e.preventDefault(); showLogin(a.dataset.mode); });
  const forgot = app.querySelector('[data-forgot]');
  if (forgot) forgot.onclick = async e => {
    e.preventDefault();
    const email = app.querySelector('[name=email]').value.trim();
    if (!email) return toast('Type your email first, then press "Forgotten password?" again.');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/' });
    error ? fail(error) : toast('Check your email for a reset link.', 'ok');
  };
  const form = app.querySelector('#auth');
  form.onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    busy(form.querySelector('button[type=submit]'), async () => {
      if (signup) {
        const { data, error } = await sb.auth.signUp({
          email: f.email, password: f.password,
          options: { data: { full_name: f.name }, emailRedirectTo: location.origin + '/' }
        });
        if (error) return fail(error);
        // Emails are confirmed automatically (see schema.sql), so sign straight in.
        if (!data.session) {
          const { error: e2 } = await sb.auth.signInWithPassword({ email: f.email, password: f.password });
          if (!e2) return;
        }
        if (!data.session) {
          app.querySelector('.card').innerHTML = `<div class="notice ok">Nearly there. We've sent a link to
            <b>${esc(f.email)}</b>. Click it to confirm your email, then ask a manager to switch your account on.</div>`;
        }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email: f.email, password: f.password });
        if (error) fail(new Error(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message));
      }
    });
  };
}

function showNewPassword() {
  app.innerHTML = `<div class="login"><div class="logo">Chai Green</div><div class="card">
    <form id="pw"><label>New password<input name="password" type="password" minlength="8" required autocomplete="new-password"></label>
    <p></p><button class="btn primary big">Save password</button></form></div></div>`;
  const form = app.querySelector('#pw');
  form.onsubmit = e => {
    e.preventDefault();
    busy(form.querySelector('button'), async () => {
      const { error } = await sb.auth.updateUser({ password: form.password.value });
      if (error) return fail(error);
      history.replaceState(null, '', '/');
      location.reload();
    });
  };
}

async function start(user) {
  state.user = user;
  try {
    state.profile = await q(sb.from('profiles').select('*').eq('id', user.id).maybeSingle());
  } catch (e) { return fail(e); }
  if (!state.profile?.active) {
    app.innerHTML = html`<div class="login"><div class="logo">Chai Green</div><div class="card">
      <div class="notice warn">Hi ${state.profile?.full_name || user.email}. Your account is waiting for a manager to switch it on.
      Ask them to open <b>Users</b> and press <b>Switch on</b>.</div>
      <button class="btn big" id="out">Sign out</button></div></div>`;
    app.querySelector('#out').onclick = () => sb.auth.signOut();
    return;
  }
  await loadSettings().catch(fail);
  // Franchise store managers see what we charge their store (never our costs).
  state.franchise = state.profile.role === 'store_manager'
    ? await q(sb.rpc('franchise_prices_visible')).catch(() => false) : false;
  renderShell();
  window.addEventListener('hashchange', route);
  route();
}

// ------------------------------------------------------------------ shell
function renderShell() {
  const role = state.profile.role;
  const nav = myNav();
  app.innerHTML = html`
    <header class="topbar">
      <button class="menu-btn" aria-label="Menu">☰</button>
      <a class="brand" href="#/${HOME[role] || ''}">Chai Green <span>${BRAND[role] || ''}</span></a>
      <div class="spacer"></div>
      <div class="who">${state.profile.full_name || state.user.email}</div>
      <button id="signout">Sign out</button>
    </header>
    <div class="shell">
      <nav class="side">${nav.map(n => !n[1]
        ? html`<div class="group">${n[0]}</div>`
        : html`<a href="#/${n[0]}" data-route="${n[0]}"><span>${n[1]}</span>${n[2]}${n[3] ? html`<span class="badge hidden" data-count="${n[3]}"></span>` : ''}</a>`)}
      </nav>
      <main id="main"></main>
    </div>
    <nav class="quickbar">${(QUICK[role] || []).map(([r, i, l]) => html`<a href="#/${r}" data-route="${r}"><span class="ico">${i}</span>${l}</a>`)}</nav>`;
  app.querySelector('#signout').onclick = () => sb.auth.signOut();
  // Tapping a link to the page you're already on starts it afresh
  // (e.g. "Stock out" again after booking one out).
  app.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === (location.hash || '#/')) route();
  });
  app.querySelector('.menu-btn').onclick = () => document.body.classList.toggle('nav-open');
  refreshCounts();
}

// Little number badges in the menu (things needing attention).
export async function refreshCounts() {
  if (['store_manager', 'store'].includes(state.profile.role)) {
    // New campaigns since this person last looked at Marketing on this device.
    let seen = '1970-01-01';
    try { seen = localStorage.getItem('cg-marketing-seen') || seen; } catch (e) { /* private mode */ }
    const { count } = await sb.from('marketing_campaigns').select('id', { count: 'exact', head: true }).gt('created_at', seen);
    setCount('marketing', count || 0);
    return;
  }
  if (isManager() && !isWarehouse()) {   // head office
    setCount('marketing', await q(sb.rpc('open_marketing_requests')).catch(() => 0));
    return;
  }
  if (!isWarehouse()) return;
  try {
    const s = await q(sb.rpc('dashboard_summary'));
    setCount('reorder', s?.to_reorder);
    setCount('orders', await q(sb.rpc('open_store_orders')).catch(() => 0));
    if (isManager()) setCount('marketing', await q(sb.rpc('open_marketing_requests')).catch(() => 0));
    setCount('users', isAdmin() ? s?.pending_users : 0);
  } catch (e) { /* not critical */ }
}
function setCount(key, n) {
  const el = app.querySelector(`[data-count="${key}"]`);
  if (!el) return;
  el.textContent = n;
  el.className = 'badge ' + (n ? 'warn' : 'hidden');
}

let routeSeq = 0;
async function route() {
  runCleanups();
  document.body.classList.remove('nav-open');
  let [name, ...params] = location.hash.replace(/^#\/?/, '').split('/');
  // Each job only opens its own pages; anything else goes to that job's home page.
  if (!myPages().includes(name.split('?')[0])) { name = HOME[state.profile.role] || ''; params = []; }
  if (!myPages().includes(name)) name = 'help';
  const key = name.split('?')[0];
  app.querySelectorAll('[data-route]').forEach(a => a.classList.toggle('active', a.dataset.route === key));
  const main = document.getElementById('main');
  const load = ROUTES[key];
  if (!load) { main.innerHTML = '<div class="empty">Page not found. <a href="#/">Go to the dashboard</a></div>'; return; }
  const seq = ++routeSeq;
  main.innerHTML = '<div class="loading">Loading…</div>';
  try {
    const mod = await load();
    if (seq !== routeSeq) return;
    await mod.render(main, params.map(p => decodeURIComponent(p.split('?')[0])));
    window.scrollTo(0, 0);
  } catch (e) {
    if (seq !== routeSeq) return;
    main.innerHTML = html`<div class="notice bad">${e.message || e}</div>`;
    console.error(e);
  }
}

boot();
