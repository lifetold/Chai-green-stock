// Warehouse home: one big button for each job, then what needs doing.
import { sb, q, rpc, state, html, money, num, date, badge, isAdmin } from '../lib.js';

export async function render(main) {
  const [s, low, rota, expiring, shopOrders] = await Promise.all([
    rpc('dashboard_summary'),
    q(sb.from('product_stock').select('id, name, qty_on_hand, unit, eff_reorder_point, on_order, stock_status, supplier_name, lead_days')
      .in('stock_status', ['out', 'reorder']).order('qty_on_hand').limit(8)),
    rpc('check_rota', { p_weeks: 1 }),
    q(sb.from('stock_batches').select('qty_remaining, expiry_date, products(id, name, unit)')
      .gt('qty_remaining', 0).not('expiry_date', 'is', null)
      .lte('expiry_date', new Date(Date.now() + state.settings.expiry_warning_days * 864e5).toISOString().slice(0, 10))
      .order('expiry_date').limit(8)),
    rpc('open_store_orders').catch(() => 0)
  ]);
  const week = rota[0];
  const checkDue = week && !['submitted', 'approved'].includes(week.status);
  const task = (href, ico, title, text, count = 0, warn = false) => html`<a class="task ${warn ? 'warn' : ''}" href="${href}">
    <span class="ico">${ico}</span><span><b>${title}</b><small>${text}</small></span>${count ? html`<span class="count">${count}</span>` : ''}</a>`;

  main.innerHTML = html`
    <div class="page-head"><div><h1>Hello ${(state.profile.full_name || '').split(' ')[0] || 'there'}</h1>
      <p class="muted">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} · What do you need to do?</p></div>
      <div class="btn-row"><a class="btn" href="#/help">❓ How to use the app</a></div></div>

    <div class="tasks">
      ${task('#/orders', '🛒', 'Pack a shop order', shopOrders ? `${shopOrders} waiting to be packed` : 'No orders waiting', shopOrders, shopOrders > 0)}
      ${task('#/goods-in', '📥', 'Stock in', 'A delivery has arrived')}
      ${task('#/dispatch', '📤', 'Stock out', 'Send stock to a store')}
      ${task('#/stock-check', '✅', 'Weekly stock check', week ? (week.status === 'approved' ? 'Done this week 👍' : `${num(week.product_count)} products to count`) : 'Count this week\'s products', 0, checkDue)}
      ${task('#/stock', '📦', 'Products & prices', 'Add a product, change cost or selling price')}
      ${task('#/reorder', '🔔', 'Reorder', s.to_reorder ? `${s.to_reorder} running low` : 'Nothing running low', s.to_reorder, s.to_reorder > 0)}
    </div>

    <div class="stats">
      <a class="stat ${s.out_of_stock ? 'bad' : ''}" href="#/stock?status=out"><div class="label">Out of stock</div><div class="value">${s.out_of_stock}</div></a>
      <a class="stat ${s.expiring ? 'warn' : ''}" href="#/stock?status=expiring"><div class="label">Going out of date soon</div><div class="value">${s.expiring}</div></a>
      <a class="stat ${s.overdue_pos ? 'warn' : ''}" href="#/purchase-orders"><div class="label">Deliveries on the way${s.overdue_pos ? ` (${s.overdue_pos} late)` : ''}</div><div class="value">${s.on_order}</div></a>
      <a class="stat" href="#/stock"><div class="label">Stock value (cost)</div><div class="value">${money(s.stock_value)}</div></a>
      ${isAdmin() ? html`
      <a class="stat ${s.overdue_total > 0 ? 'bad' : ''}" href="#/invoices"><div class="label">Unpaid invoices${s.overdue_total > 0 ? ` (${money(s.overdue_total)} overdue)` : ''}</div><div class="value">${money(s.unpaid_total)}</div></a>
      <a class="stat" href="#/invoices"><div class="label">Invoiced last 7 days</div><div class="value">${money(s.dispatched_7d)}</div></a>` : ''}
    </div>

    <div class="grid two">
      <div class="card"><h2>Running low</h2>
        ${low.length ? html`<div class="table-wrap"><table><tbody>${low.map(p => html`
          <tr class="click" data-href="#/product/${p.id}"><td>${p.name}<br><small>${p.supplier_name || 'No supplier'} · ${p.lead_days} day lead time</small></td>
          <td class="num">${num(p.qty_on_hand)} ${p.unit}<br>${badge(p.stock_status)}</td></tr>`)}</tbody></table></div>
          <p><a href="#/reorder">Reorder now →</a></p>` : html`<p class="muted">Nothing below its reorder level. 👍</p>`}
      </div>
      <div class="card"><h2>Going out of date</h2>
        ${expiring.length ? html`<div class="table-wrap"><table><tbody>${expiring.map(b => html`
          <tr class="click" data-href="#/product/${b.products.id}"><td>${b.products.name}</td>
          <td class="num">${num(b.qty_remaining)} ${b.products.unit}<br>
          ${badge(new Date(b.expiry_date) < new Date() ? 'out' : 'reorder', 'Use by ' + date(b.expiry_date))}</td></tr>`)}</tbody></table></div>
          <p class="muted">Send these out first, or write them off when they go out of date.</p>`
          : html`<p class="muted">Nothing due to go out of date in the next ${state.settings.expiry_warning_days} days.</p>`}
      </div>
    </div>`;

  main.querySelectorAll('[data-href]').forEach(tr => tr.onclick = () => { location.hash = tr.dataset.href; });
}
