/* ============================================================
   VASY ERP — FULL 13-MODULE INTERACTIVE APPLICATION
   Connected live to VasyStore (localStorage persistent)
   ============================================================ */

(() => {
  'use strict';

  const S = window.VasyStore;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ROUTES = {
    dashboard: { title: 'Dashboard', sub: 'Real-time overview across your business' },
    vina: { title: 'vina AI', sub: 'Ask questions across your live ERP records' },
    contacts: { title: 'Contacts', sub: 'Customers, suppliers, GSTIN & balances' },
    users: { title: 'Users & Roles', sub: 'Staff accounts, permissions & outlet mapping' },
    outlets: { title: 'Locations / Outlet', sub: 'Multi-store & central warehouse control' },
    items: { title: 'Items & Inventory', sub: 'SKUs, barcodes, stock levels & audit log' },
    production: { title: 'Production (BOM)', sub: 'Recipes, raw material consumption & batch runs' },
    purchase: { title: 'Purchase Orders', sub: 'Supplier POs, GRN receiving & stock inward' },
    sales: { title: 'Sales & Invoices', sub: 'B2B/B2C GST invoices, payments & printing' },
    pos: { title: 'Point of Sale', sub: 'Fast billing synced live with stock & CRM' },
    crm: { title: 'CRM & Loyalty', sub: 'Customer segments, coupons & WhatsApp offers' },
    accounting: { title: 'Accounting & GST', sub: 'Expenses, P&L statement & GSTR summaries' },
    reports: { title: 'Reports / Analytics', sub: 'Sales insights, valuation & CSV exports' }
  };

  let currentRoute = 'dashboard';
  let dashChartMode = 'monthly';
  let accTab = 'overview';
  let posState = {
    mode: 'Walk In',
    cat: 'all',
    search: '',
    customerId: 'CNT-1',
    coupon: '',
    redeemPts: false,
    cart: new Map([['ITM-101', 1], ['ITM-102', 2]])
  };

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2700);
  }

  /* ---------- Reusable Modal ---------- */
  const modalBackdrop = $('#erpModal');
  const modalCard = $('#erpModalCard');
  function openModal({ eyebrow = 'VASY ERP', title, body, wide = false, onMount }) {
    $('#erpModalEyebrow').textContent = eyebrow;
    $('#erpModalTitle').textContent = title;
    $('#erpModalBody').innerHTML = body;
    modalCard.classList.toggle('is-wide', wide);
    modalBackdrop.hidden = false;
    onMount?.($('#erpModalBody'));
  }
  function closeModal() {
    modalBackdrop.hidden = true;
    $('#erpModalBody').innerHTML = '';
  }
  $('#erpModalClose').addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalBackdrop.hidden) closeModal();
    if (currentRoute === 'pos' && modalBackdrop.hidden) {
      if (e.key === 'F5') { e.preventDefault(); checkoutPOS('UPI'); }
      if (e.key === 'F3') { e.preventDefault(); checkoutPOS('Card'); }
      if (e.key === 'F4') { e.preventDefault(); checkoutPOS('Cash'); }
      if (e.key === 'F12') { e.preventDefault(); checkoutPOS('Split'); }
    }
  });

  /* ---------- Sidebar, Outlet Selector & Badges ---------- */
  function syncChrome() {
    const sel = $('#globalOutletSelect');
    const outlets = S.state.outlets;
    sel.innerHTML = `<option value="all">All Outlets (${outlets.length})</option>` +
      outlets.map((o) => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('');
    sel.value = S.state.activeOutletId || 'all';

    const lowCount = S.getLowStockItems().length;
    const unpaidCount = S.state.invoices.filter((i) => i.status !== 'Paid').length;
    $('#badgeContacts').textContent = S.state.contacts.length;
    const lowBadge = $('#badgeLowStock');
    lowBadge.textContent = lowCount;
    lowBadge.style.display = lowCount > 0 ? 'inline-flex' : 'none';
    $('#notifDot').hidden = lowCount === 0 && unpaidCount === 0;
  }

  $('#globalOutletSelect').addEventListener('change', (e) => {
    S.state.activeOutletId = e.target.value;
    S.save();
    render();
    toast(e.target.value === 'all' ? 'Viewing all outlets' : 'Filtered by selected outlet');
  });

  /* Notifications Popover */
  const notifBtn = $('#notifBtn');
  const notifPop = $('#notifPopover');
  notifBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = notifPop.hidden;
    if (!opening) { notifPop.hidden = true; return; }
    const low = S.getLowStockItems();
    const unpaid = S.state.invoices.filter((i) => i.status !== 'Paid');
    notifPop.innerHTML = `
      <h4>Alerts (${low.length + unpaid.length})</h4>
      ${low.slice(0, 4).map((i) => `
        <div class="notif-row">
          <span><strong>${esc(i.name)}</strong> (${i.stock} left)</span>
          <button type="button" class="btn-outline btn-xs" data-quick-po="${esc(i.id)}">Create PO</button>
        </div>
      `).join('')}
      ${unpaid.slice(0, 3).map((inv) => `
        <div class="notif-row">
          <span><strong>${esc(inv.id)}</strong> unpaid · ${S.inr(inv.total)}</span>
          <button type="button" class="btn-primary btn-xs" data-go="sales">View</button>
        </div>
      `).join('')}
      ${!low.length && !unpaid.length ? '<div class="notif-row">All clear — zero alerts!</div>' : ''}
    `;
    notifPop.hidden = false;
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#notifPopover') && !e.target.closest('#notifBtn')) notifPop.hidden = true;
    if (!e.target.closest('.global-search')) $('#globalSearchResults').hidden = true;
  });

  /* Global Search */
  $('#globalSearchInput').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    const box = $('#globalSearchResults');
    if (!q) { box.hidden = true; return; }
    const hits = [];
    S.state.items.filter((i) => i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q))
      .slice(0, 4).forEach((i) => hits.push({ label: i.name, meta: `${i.sku} · ${i.stock} in stock`, route: 'items' }));
    S.state.invoices.filter((i) => i.id.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q))
      .slice(0, 4).forEach((i) => hits.push({ label: `${i.id} — ${i.customerName}`, meta: S.inr(i.total), route: 'sales' }));
    S.state.contacts.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q))
      .slice(0, 3).forEach((c) => hits.push({ label: c.name, meta: `${c.type} · ${c.phone}`, route: 'contacts' }));

    box.innerHTML = hits.length
      ? hits.map((h) => `<button type="button" class="sr-item" data-go="${h.route}"><span>${esc(h.label)}</span><small>${esc(h.meta)}</small></button>`).join('')
      : '<div style="padding:10px;font-size:12.5px;color:#8a93a1">No matching records</div>';
    box.hidden = false;
  });

  /* Mobile Drawer */
  const sidebar = $('#erpSidebar');
  const backdrop = $('#sidebarBackdrop');
  $('#openSidebarBtn').addEventListener('click', () => { sidebar.classList.add('is-open'); backdrop.classList.add('is-open'); });
  const closeSidebar = () => { sidebar.classList.remove('is-open'); backdrop.classList.remove('is-open'); };
  $('#closeSidebarBtn').addEventListener('click', closeSidebar);
  backdrop.addEventListener('click', closeSidebar);

  /* Routing */
  function navigate(route) {
    if (!ROUTES[route]) route = 'dashboard';
    currentRoute = route;
    window.location.hash = route;
    $$('#sidebarNav .nav-item').forEach((b) => b.classList.toggle('is-active', b.dataset.route === route));
    $('#pageTitle').textContent = ROUTES[route].title;
    $('#pageSubtitle').textContent = ROUTES[route].sub;
    closeSidebar();
    notifPop.hidden = true;
    $('#globalSearchResults').hidden = true;
    render();
  }

  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-route], [data-route-jump], [data-go]');
    if (navBtn) {
      e.preventDefault();
      navigate(navBtn.dataset.route || navBtn.dataset.routeJump || navBtn.dataset.go);
    }
    const qpo = e.target.closest('[data-quick-po]');
    if (qpo) {
      e.preventDefault();
      createDraftPOForItems([qpo.dataset.quickPo]);
    }
  });

  $('#topbarNewInvoiceBtn').addEventListener('click', () => openNewInvoiceModal());
  $('#resetDataBtn').addEventListener('click', () => {
    if (confirm('Reset all ERP data back to default sample records?')) {
      S.reset();
      posState.cart = new Map([['ITM-101', 1], ['ITM-102', 2]]);
      toast('Demo data restored');
      render();
    }
  });

  /* Helper: Outlet name */
  const outletName = (id) => S.state.outlets.find((o) => o.id === id)?.name || 'Head Office';
  const itemById = (id) => S.state.items.find((i) => i.id === id);

  /* Helper: Stock Log */
  function logStock(itemName, delta, reason) {
    S.state.stockLog.unshift({
      ts: new Date().toISOString().slice(0, 16).replace('T', ' '),
      item: itemName,
      delta,
      reason
    });
    if (S.state.stockLog.length > 40) S.state.stockLog.pop();
  }

  /* Helper: Create Draft PO from Low Stock */
  function createDraftPOForItems(itemIds) {
    const supplier = S.state.contacts.find((c) => c.type === 'Supplier') || { id: 'CNT-5', name: 'Deccan Agro Foods' };
    const lines = itemIds.map((id) => itemById(id)).filter(Boolean).map((it) => ({
      itemId: it.id,
      name: it.name,
      qty: Math.max(10, (it.reorder * 2) - it.stock),
      cost: it.cost,
      gst: it.gst
    }));
    if (!lines.length) return;
    const subtotal = lines.reduce((s, l) => s + l.qty * l.cost, 0);
    const gst = lines.reduce((s, l) => s + (l.qty * l.cost * l.gst) / 100, 0);
    const poId = S.uid('PO');
    S.state.purchases.unshift({
      id: poId,
      date: S.today(),
      supplierId: supplier.id,
      supplierName: supplier.name,
      outletId: 'OUT-4',
      status: 'Draft',
      subtotal: Math.round(subtotal),
      gst: Math.round(gst),
      total: Math.round(subtotal + gst),
      lines
    });
    S.save();
    syncChrome();
    toast(`Created Draft ${poId} for ${lines.length} item(s)`);
    navigate('purchase');
  }

  /* ============================================================
     1. DASHBOARD
     ============================================================ */
  function renderDashboard(el) {
    const m = S.computeMetrics();
    const lowItems = S.getLowStockItems();
    const recentInv = S.state.invoices.slice(0, 5);
    const monthly = {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      vals: [38, 46, 44, 58, 52, 68, 64, 76, 71, 82, 91, 96]
    };
    const weekly = {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      vals: [58, 72, 66, 80, 88, 96, 78]
    };
    const chart = dashChartMode === 'monthly' ? monthly : weekly;
    const offset = Math.round(270 - (270 * m.bhiPct) / 100);

    const outletSales = S.state.outlets.filter((o) => o.type === 'Retail Store').map((o) => ({
      name: o.name,
      total: S.state.invoices.filter((inv) => inv.outletId === o.id).reduce((s, i) => s + Number(i.total), 0)
    })).sort((a, b) => b.total - a.total);
    const maxOutlet = Math.max(1, ...outletSales.map((o) => o.total));

    el.innerHTML = `
      <div class="quick-actions">
        <button type="button" class="btn-primary btn-sm" id="qaNewInv">+ New Invoice</button>
        <button type="button" class="btn-outline btn-sm" data-go="pos">Open POS</button>
        <button type="button" class="btn-outline btn-sm" id="qaAddItem">+ Add SKU</button>
        <button type="button" class="btn-outline btn-sm" data-go="production">Run Production Batch</button>
        <button type="button" class="btn-vina btn-sm" data-go="vina">✻ Ask vina AI</button>
      </div>

      <div class="grid-4">
        <div class="kpi-card">
          <div class="kpi-label">Total Sales</div>
          <div class="kpi-value">${S.inr(m.totalSales)}</div>
          <div class="kpi-meta">${m.totalOrders} invoices <span>· live ledger</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Inventory Value</div>
          <div class="kpi-value">${S.inr(m.inventoryValue)}</div>
          <div class="kpi-meta ${m.lowStockCount ? 'is-warn' : ''}">${m.lowStockCount} low stock <span>· ${S.state.items.length} SKUs</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Receivables Pending</div>
          <div class="kpi-value">${S.inr(m.receivables)}</div>
          <div class="kpi-meta ${m.receivables > 0 ? 'is-warn' : ''}">${S.state.invoices.filter((i) => i.status !== 'Paid').length} unpaid <span>invoices</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Gross Profit</div>
          <div class="kpi-value">${S.inr(m.grossProfit)}</div>
          <div class="kpi-meta">Net GST due <span>${S.inr(m.netGstPayable)}</span></div>
        </div>
      </div>

      <div class="dash-split">
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Sales Overview</h3>
              <p>${dashChartMode === 'monthly' ? 'Last 12 months trend' : 'Last 7 days trend'}</p>
            </div>
            <div class="seg-toggle">
              <button type="button" class="${dashChartMode === 'monthly' ? 'is-active' : ''}" data-cmode="monthly">Monthly</button>
              <button type="button" class="${dashChartMode === 'weekly' ? 'is-active' : ''}" data-cmode="weekly">Weekly</button>
            </div>
          </div>
          <div class="bar-chart">
            ${chart.vals.map((v, idx) => `
              <div class="bar-col ${idx >= chart.vals.length - 2 ? 'is-highlight' : ''}">
                <div class="bar-rect" style="height:${v}%"></div>
                <span>${chart.labels[idx]}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h3>Business Health Index (BHI)</h3>
              <p>Live score from stock, margin &amp; collections</p>
            </div>
            <span class="badge ${m.bhiPct >= 78 ? 'badge-success' : 'badge-warning'}">${m.bhiLabel}</span>
          </div>
          <div class="bhi-wrap">
            <svg viewBox="0 0 220 130">
              <path d="M 24 112 A 86 86 0 0 1 196 112" fill="none" stroke="#E4E8ED" stroke-width="18" stroke-linecap="round"/>
              <path d="M 24 112 A 86 86 0 0 1 196 112" fill="none" stroke="#22A7E0" stroke-width="18" stroke-linecap="round" stroke-dasharray="270" stroke-dashoffset="${offset}"/>
            </svg>
            <div class="bhi-center">
              <strong>${m.bhiPct}%</strong>
              <small>${m.bhiScore} / 900</small>
            </div>
          </div>
          <div class="horiz-bars mt-16">
            ${outletSales.map((o) => `
              <div class="hbar-row">
                <span>${esc(o.name.replace(' Flagship', '').replace(' Outlet', ''))}</span>
                <div class="hbar-track"><i style="width:${Math.round((o.total / maxOutlet) * 100)}%"></i></div>
                <strong>${S.inr(o.total)}</strong>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="dash-split">
        <div class="card">
          <div class="card-head">
            <div><h3>Recent Invoices</h3><p>Latest B2B &amp; POS billing activity</p></div>
            <button type="button" class="btn-outline btn-xs" data-go="sales">View all →</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Invoice</th><th>Customer</th><th>Channel</th><th class="num">Amount</th><th>Status</th></tr></thead>
              <tbody>
                ${recentInv.map((inv) => `
                  <tr>
                    <td class="mono"><strong>${esc(inv.id)}</strong></td>
                    <td>${esc(inv.customerName)}</td>
                    <td><span class="badge badge-info">${esc(inv.channel)}</span></td>
                    <td class="num"><strong>${S.inr(inv.total)}</strong></td>
                    <td><span class="badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-warning'}">${esc(inv.status)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Low Stock Alerts</h3><p>Items at or below reorder level</p></div>
            ${lowItems.length ? `<button type="button" class="btn-vina btn-xs" id="dashCreateAllPo">Auto PO (${lowItems.length})</button>` : ''}
          </div>
          ${lowItems.length ? lowItems.map((it) => `
            <div class="notif-row">
              <div>
                <strong>${esc(it.name)}</strong>
                <div class="mono" style="font-size:11px;color:#8a93a1">${esc(it.sku)} · Reorder at ${it.reorder}</div>
              </div>
              <div class="actions-cell">
                <span class="badge badge-danger">${it.stock} left</span>
                <button type="button" class="btn-outline btn-xs" data-quick-po="${esc(it.id)}">PO</button>
              </div>
            </div>
          `).join('') : '<p style="color:#168754;font-weight:600;margin:8px 0">All SKUs are well stocked!</p>'}
        </div>
      </div>
    `;

    $('#qaNewInv', el)?.addEventListener('click', () => openNewInvoiceModal());
    $('#qaAddItem', el)?.addEventListener('click', () => openItemModal());
    $('#dashCreateAllPo', el)?.addEventListener('click', () => createDraftPOForItems(lowItems.map((i) => i.id)));
    $$('[data-cmode]', el).forEach((b) => b.addEventListener('click', () => { dashChartMode = b.dataset.cmode; renderDashboard(el); }));
  }

  /* ============================================================
     2. VINA AI ASSISTANT (LIVE DATA QUERIES)
     ============================================================ */
  function answerVina(query) {
    const q = query.toLowerCase();
    const m = S.computeMetrics('all');
    const low = S.getLowStockItems();
    const slow = S.getSlowMovingItems();

    if (q.includes('restock') || q.includes('low stock') || q.includes('stock') && q.includes('kitna')) {
      return {
        html: low.length
          ? `<p>These <strong>${low.length} items</strong> are at or below their reorder level right now:</p>
             <div class="vina-list">${low.map((i) => `<div class="vina-list-row"><span>${esc(i.name)}</span><code class="mono">${esc(i.sku)}</code><em>${i.stock} left</em></div>`).join('')}</div>
             <button type="button" class="btn-vina btn-xs" id="vinaPoAction">Create Draft Purchase Order</button>`
          : `<p>Every SKU is currently above its reorder level. Inventory value is <strong>${S.inr(m.inventoryValue)}</strong>.</p>`,
        citation: `SOURCE · INVENTORY MASTER · ${S.state.items.length} SKUS · LIVE`,
        poIds: low.map((i) => i.id)
      };
    }
    if (q.includes('outlet') || q.includes('best') || q.includes('performing') || q.includes('store')) {
      const ranked = S.state.outlets.filter((o) => o.type === 'Retail Store').map((o) => ({
        name: o.name,
        total: S.state.invoices.filter((i) => i.outletId === o.id).reduce((s, i) => s + Number(i.total), 0)
      })).sort((a, b) => b.total - a.total);
      const max = Math.max(1, ranked[0]?.total || 1);
      return {
        html: `<p><strong>${esc(ranked[0]?.name)}</strong> is your top-performing outlet with <strong>${S.inr(ranked[0]?.total)}</strong> in sales:</p>
               <div class="horiz-bars" style="margin-top:8px">${ranked.map((r) => `<div class="hbar-row"><span>${esc(r.name)}</span><div class="hbar-track"><i style="width:${Math.round((r.total / max) * 100)}%;background:#1f4d3f"></i></div><strong>${S.inr(r.total)}</strong></div>`).join('')}</div>`,
        citation: `SOURCE · SALES & POS · ${ranked.length} OUTLETS · LIVE`
      };
    }
    if (q.includes('expense') || q.includes('kharch')) {
      const byCat = {};
      S.state.expenses.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount); });
      return {
        html: `<p>Your total recorded expenses are <strong>${S.inr(m.totalExpenses)}</strong> across ${S.state.expenses.length} entries:</p>
               <div class="vina-list">${Object.entries(byCat).map(([k, v]) => `<div class="vina-list-row"><span>${esc(k)}</span><span></span><strong>${S.inr(v)}</strong></div>`).join('')}</div>`,
        citation: `SOURCE · ACCOUNTING LEDGER · LIVE`
      };
    }
    if (q.includes('gst') || q.includes('tax')) {
      return {
        html: `<p>Live GST position across your recorded invoices and POs:</p>
               <div class="vina-list">
                 <div class="vina-list-row"><span>Output GST (Sales)</span><span></span><strong>${S.inr(m.outputGst)}</strong></div>
                 <div class="vina-list-row"><span>Input GST (Purchases)</span><span></span><strong>${S.inr(m.inputGst)}</strong></div>
                 <div class="vina-list-row"><span>Net GST Payable</span><span></span><strong>${S.inr(m.netGstPayable)}</strong></div>
               </div>`,
        citation: `SOURCE · GST ENGINE · LIVE`
      };
    }
    if (q.includes('slow') || q.includes('90') || q.includes('dead')) {
      return {
        html: slow.length
          ? `<p>Found <strong>${slow.length} slow-moving SKU(s)</strong> with stock on hand and zero sales in 90 days:</p>
             <div class="vina-list">${slow.map((i) => `<div class="vina-list-row"><span>${esc(i.name)}</span><code class="mono">${i.stock} units</code><strong>${S.inr(i.cost * i.stock)}</strong></div>`).join('')}</div>
             <p>Tip: Create a combo coupon in <strong>CRM &amp; Loyalty</strong> to clear this stock faster.</p>`
          : `<p>No slow-moving SKUs detected right now.</p>`,
        citation: `SOURCE · INVENTORY AGING · LIVE`
      };
    }
    if (q.includes('employee') || q.includes('staff') || q.includes('user')) {
      const roles = {};
      S.state.users.forEach((u) => { roles[u.role] = (roles[u.role] || 0) + 1; });
      return {
        html: `<p>You have <strong>${S.state.users.length} active staff members</strong> across ${S.state.outlets.length} locations: ${Object.entries(roles).map(([r, c]) => `${r} (${c})`).join(', ')}.</p>`,
        citation: `SOURCE · USERS DIRECTORY · LIVE`
      };
    }
    if (q.includes('unpaid') || q.includes('receivable') || q.includes('pending') || q.includes('due')) {
      const unpaid = S.state.invoices.filter((i) => i.status !== 'Paid');
      return {
        html: unpaid.length
          ? `<p>You have <strong>${unpaid.length} unpaid invoice(s)</strong> totaling <strong>${S.inr(m.receivables)}</strong>:</p>
             <div class="vina-list">${unpaid.map((i) => `<div class="vina-list-row"><span>${esc(i.customerName)}</span><code class="mono">${esc(i.id)}</code><strong>${S.inr(i.total)}</strong></div>`).join('')}</div>`
          : `<p>All invoices are paid in full!</p>`,
        citation: `SOURCE · ACCOUNTS RECEIVABLE · LIVE`
      };
    }
    if (q.includes('profit') || q.includes('summary') || q.includes('sales') || q.includes('aaj')) {
      return {
        html: `<p>Live business snapshot: <strong>${S.inr(m.totalSales)}</strong> total sales across <strong>${m.totalOrders} invoices</strong>, gross profit of <strong>${S.inr(m.grossProfit)}</strong>, inventory valued at <strong>${S.inr(m.inventoryValue)}</strong>, and BHI health score of <strong>${m.bhiPct}% (${m.bhiLabel})</strong>.</p>`,
        citation: `SOURCE · UNIFIED ERP GRAPH · LIVE`
      };
    }
    return {
      html: `<p>Right now your ERP tracks <strong>${S.state.items.length} SKUs</strong> (${S.inr(m.inventoryValue)}), <strong>${S.state.invoices.length} invoices</strong> (${S.inr(m.totalSales)}), and <strong>${low.length} low-stock alert(s)</strong>. Try asking about restocks, top outlets, GST, expenses, unpaid receivables, or slow-moving items!</p>`,
      citation: `SOURCE · VINA ASSISTANT · CONNECTED`
    };
  }

  function renderVina(el) {
    if (!S.state.vinaHistory.length) {
      const first = answerVina('Which outlet is performing best today?');
      const second = answerVina('What should I restock first?');
      S.state.vinaHistory = [
        { role: 'user', text: 'Which outlet is performing best today?' },
        { role: 'ai', ...first },
        { role: 'user', text: 'What should I restock first?' },
        { role: 'ai', ...second }
      ];
      S.save();
    }

    el.innerHTML = `
      <div class="vina-shell">
        <div class="vina-top">
          <div class="vina-id">
            <span class="vina-mark">✻</span>
            <div>
              <strong>vina</strong>
              <small>Connected live to ${S.state.items.length} SKUs · ${S.state.invoices.length} invoices · ${S.state.outlets.length} outlets</small>
            </div>
          </div>
          <div class="actions-cell">
            <button type="button" class="btn-outline btn-xs" id="vinaClearBtn">+ New chat</button>
          </div>
        </div>
        <div class="vina-feed" id="vinaFeed">
          ${S.state.vinaHistory.map((msg) => msg.role === 'user'
            ? `<div class="vina-msg-user">${esc(msg.text)}</div>`
            : `<div class="vina-msg-ai"><span class="vina-mark" style="width:28px;height:28px;font-size:15px">✻</span><div class="vina-ai-box">${msg.html}<div class="vina-citation">${esc(msg.citation)}</div></div></div>`
          ).join('')}
        </div>
        <div class="vina-suggestions">
          ${[
            'What should I restock first?',
            'Which outlet is performing best?',
            'How much GST is payable?',
            'What are my unpaid receivables?',
            'Show total expenses',
            'Which products are slow-moving?',
            'How many employees do I have?'
          ].map((p) => `<button type="button" class="vina-chip" data-vprompt="${esc(p)}">${esc(p)}</button>`).join('')}
        </div>
        <form class="vina-composer" id="vinaForm">
          <input type="text" id="vinaInput" placeholder="Ask vina about sales, stock, GST, or outlets (English / Hindi)…" />
          <button type="submit" class="btn-vina btn-sm">Ask →</button>
        </form>
      </div>
    `;

    const feed = $('#vinaFeed', el);
    feed.scrollTop = feed.scrollHeight;

    const send = (text) => {
      if (!text.trim()) return;
      const ans = answerVina(text);
      S.state.vinaHistory.push({ role: 'user', text }, { role: 'ai', ...ans });
      S.save();
      renderVina(el);
    };

    $('#vinaForm', el).addEventListener('submit', (e) => {
      e.preventDefault();
      send($('#vinaInput', el).value);
    });
    $$('[data-vprompt]', el).forEach((b) => b.addEventListener('click', () => send(b.dataset.vprompt)));
    $('#vinaClearBtn', el).addEventListener('click', () => {
      S.state.vinaHistory = [{ role: 'ai', html: '<p>New chat ready. Ask me anything across your live Vasy ERP records.</p>', citation: 'SOURCE · VINA READY' }];
      S.save();
      renderVina(el);
    });
    $('#vinaPoAction', el)?.addEventListener('click', () => {
      const ids = S.getLowStockItems().map((i) => i.id);
      if (ids.length) createDraftPOForItems(ids);
      else toast('No low-stock items to reorder');
    });
  }

  /* ============================================================
     3. CONTACTS (CUSTOMERS & SUPPLIERS)
     ============================================================ */
  let contactFilter = 'All';
  let contactSearch = '';
  function renderContacts(el) {
    const rows = S.state.contacts.filter((c) => {
      const okType = contactFilter === 'All' || c.type === contactFilter;
      const q = contactSearch.toLowerCase();
      const okQ = !q || c.name.toLowerCase().includes(q) || c.phone.includes(q) || (c.city || '').toLowerCase().includes(q);
      return okType && okQ;
    });
    el.innerHTML = `
      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div class="seg-toggle">
            ${['All', 'Customer', 'Supplier'].map((t) => `<button type="button" class="${contactFilter === t ? 'is-active' : ''}" data-cfilt="${t}">${t}</button>`).join('')}
          </div>
          <input class="input-ctrl" id="contactSearchInp" placeholder="Search name, phone, city…" value="${esc(contactSearch)}" />
        </div>
        <div class="actions-cell">
          <button type="button" class="btn-outline btn-sm" id="exportContactsBtn">Export CSV</button>
          <button type="button" class="btn-primary btn-sm" id="addContactBtn">+ Add Contact</button>
        </div>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Type</th><th>Phone</th><th>City</th><th>GSTIN</th><th class="num">Points</th><th class="num">Balance</th><th>Actions</th></tr></thead>
            <tbody>
              ${rows.map((c) => `
                <tr>
                  <td><strong>${esc(c.name)}</strong><div style="font-size:11.5px;color:#8a93a1">${esc(c.email)}</div></td>
                  <td><span class="badge ${c.type === 'Customer' ? 'badge-info' : 'badge-neutral'}">${esc(c.type)}</span></td>
                  <td class="mono">${esc(c.phone)}</td>
                  <td>${esc(c.city)}</td>
                  <td class="mono">${esc(c.gstin || '—')}</td>
                  <td class="num">${c.points || 0}</td>
                  <td class="num"><strong>${S.inr(c.balance)}</strong></td>
                  <td class="actions-cell">
                    <button type="button" class="btn-outline btn-xs" data-edit-cnt="${esc(c.id)}">Edit</button>
                    <button type="button" class="btn-danger-ghost" data-del-cnt="${esc(c.id)}">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    $$('[data-cfilt]', el).forEach((b) => b.addEventListener('click', () => { contactFilter = b.dataset.cfilt; renderContacts(el); }));
    $('#contactSearchInp', el).addEventListener('input', (e) => { contactSearch = e.target.value; renderContacts(el); $('#contactSearchInp', el).focus(); });
    $('#exportContactsBtn', el).addEventListener('click', () => { S.exportCSV('vasy-contacts.csv', S.state.contacts); toast('Exported contacts CSV'); });
    $('#addContactBtn', el).addEventListener('click', () => openContactModal());
    $$('[data-edit-cnt]', el).forEach((b) => b.addEventListener('click', () => openContactModal(S.state.contacts.find((c) => c.id === b.dataset.editCnt))));
    $$('[data-del-cnt]', el).forEach((b) => b.addEventListener('click', () => {
      S.state.contacts = S.state.contacts.filter((c) => c.id !== b.dataset.delCnt);
      S.save(); syncChrome(); renderContacts(el); toast('Contact removed');
    }));
  }

  function openContactModal(existing) {
    openModal({
      eyebrow: existing ? 'EDIT CONTACT' : 'NEW CONTACT',
      title: existing ? existing.name : 'Add Customer or Supplier',
      body: `
        <form id="cntForm" class="form-grid">
          <label class="field">Type<select name="type"><option ${existing?.type === 'Customer' ? 'selected' : ''}>Customer</option><option ${existing?.type === 'Supplier' ? 'selected' : ''}>Supplier</option></select></label>
          <label class="field">Tier<select name="tier"><option>New</option><option>Repeat</option><option>VIP</option><option>Preferred</option></select></label>
          <label class="field form-full">Full / Business Name<input name="name" required value="${esc(existing?.name || '')}" /></label>
          <label class="field">Phone<input name="phone" required value="${esc(existing?.phone || '')}" /></label>
          <label class="field">Email<input name="email" type="email" value="${esc(existing?.email || '')}" /></label>
          <label class="field">City<input name="city" value="${esc(existing?.city || 'Bengaluru')}" /></label>
          <label class="field">GSTIN (optional)<input name="gstin" value="${esc(existing?.gstin || '')}" /></label>
          <label class="field">Opening Balance (₹)<input name="balance" type="number" value="${existing?.balance ?? 0}" /></label>
          <label class="field">Loyalty Points<input name="points" type="number" value="${existing?.points ?? 0}" /></label>
          <div class="modal-actions form-full">
            <button type="button" class="btn-outline" id="mCancel">Cancel</button>
            <button type="submit" class="btn-primary">${existing ? 'Save Changes' : 'Create Contact'}</button>
          </div>
        </form>
      `,
      onMount: (body) => {
        $('#mCancel', body).addEventListener('click', closeModal);
        $('#cntForm', body).addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target));
          fd.balance = Number(fd.balance || 0);
          fd.points = Number(fd.points || 0);
          if (existing) Object.assign(existing, fd);
          else S.state.contacts.unshift({ id: S.uid('CNT'), ...fd });
          S.save(); syncChrome(); closeModal(); render(); toast(existing ? 'Contact updated' : 'Contact added');
        });
      }
    });
  }

  /* ============================================================
     4. USERS & ROLES
     ============================================================ */
  function renderUsers(el) {
    el.innerHTML = `
      <div class="module-toolbar">
        <div class="toolbar-filters"><span class="badge badge-info">${S.state.users.length} Team Members</span></div>
        <button type="button" class="btn-primary btn-sm" id="addUserBtn">+ Add User</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Assigned Outlet</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${S.state.users.map((u) => `
                <tr>
                  <td><strong>${esc(u.name)}</strong></td>
                  <td>${esc(u.email)}</td>
                  <td><span class="badge badge-info">${esc(u.role)}</span></td>
                  <td>${esc(outletName(u.outletId))}</td>
                  <td><span class="badge ${u.status === 'Active' ? 'badge-success' : 'badge-neutral'}">${esc(u.status)}</span></td>
                  <td><button type="button" class="btn-outline btn-xs" data-toggle-usr="${esc(u.id)}">${u.status === 'Active' ? 'Deactivate' : 'Activate'}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    $$('[data-toggle-usr]', el).forEach((b) => b.addEventListener('click', () => {
      const u = S.state.users.find((x) => x.id === b.dataset.toggleUsr);
      if (u) u.status = u.status === 'Active' ? 'Inactive' : 'Active';
      S.save(); renderUsers(el); toast('User status updated');
    }));
    $('#addUserBtn', el).addEventListener('click', () => openModal({
      eyebrow: 'NEW TEAM MEMBER',
      title: 'Add Staff User',
      body: `
        <form id="usrForm" class="form-grid">
          <label class="field form-full">Full Name<input name="name" required /></label>
          <label class="field form-full">Email<input name="email" type="email" required /></label>
          <label class="field">Role<select name="role"><option>Store Manager</option><option>Cashier</option><option>Accountant</option><option>Production Head</option><option>Admin</option></select></label>
          <label class="field">Outlet<select name="outletId">${S.state.outlets.map((o) => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('')}</select></label>
          <div class="modal-actions form-full"><button type="submit" class="btn-primary">Create User</button></div>
        </form>
      `,
      onMount: (body) => $('#usrForm', body).addEventListener('submit', (e) => {
        e.preventDefault();
        S.state.users.push({ id: S.uid('USR'), status: 'Active', ...Object.fromEntries(new FormData(e.target)) });
        S.save(); closeModal(); renderUsers(el); toast('Staff user added');
      })
    }));
  }

  /* ============================================================
     5. LOCATIONS / OUTLETS
     ============================================================ */
  function renderOutlets(el) {
    el.innerHTML = `
      <div class="module-toolbar">
        <div class="toolbar-filters"><span class="badge badge-info">${S.state.outlets.length} Locations Active</span></div>
        <button type="button" class="btn-primary btn-sm" id="addOutletBtn">+ Add Outlet / Warehouse</button>
      </div>
      <div class="grid-2">
        ${S.state.outlets.map((o) => {
          const sales = S.state.invoices.filter((i) => i.outletId === o.id).reduce((s, i) => s + Number(i.total), 0);
          const orders = S.state.invoices.filter((i) => i.outletId === o.id).length;
          return `
            <div class="card">
              <div class="card-head">
                <div><h3>${esc(o.name)}</h3><p>${esc(o.type)} · ${esc(o.city)}</p></div>
                <span class="badge badge-success">${esc(o.status)}</span>
              </div>
              <div class="grid-2" style="margin-top:8px">
                <div><small style="color:#8a93a1">Manager</small><div style="font-weight:600">${esc(o.manager)}</div></div>
                <div><small style="color:#8a93a1">Total Sales</small><div style="font-weight:800;font-size:18px;color:#0f6d99">${S.inr(sales)} <small style="font-weight:500;color:#8a93a1">(${orders})</small></div></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    $('#addOutletBtn', el).addEventListener('click', () => openModal({
      eyebrow: 'NEW LOCATION',
      title: 'Add Outlet or Warehouse',
      body: `
        <form id="outForm" class="form-grid">
          <label class="field form-full">Outlet Name<input name="name" required placeholder="e.g., Jayanagar Store" /></label>
          <label class="field">City<input name="city" required value="Bengaluru" /></label>
          <label class="field">Type<select name="type"><option>Retail Store</option><option>Warehouse &amp; BOM</option><option>Franchise</option></select></label>
          <label class="field form-full">Store Manager<input name="manager" required placeholder="e.g., Kavya Iyer" /></label>
          <div class="modal-actions form-full"><button type="submit" class="btn-primary">Create Location</button></div>
        </form>
      `,
      onMount: (body) => $('#outForm', body).addEventListener('submit', (e) => {
        e.preventDefault();
        S.state.outlets.push({ id: S.uid('OUT'), status: 'Active', ...Object.fromEntries(new FormData(e.target)) });
        S.save(); syncChrome(); closeModal(); renderOutlets(el); toast('New outlet created');
      })
    }));
  }

  /* ============================================================
     6. ITEMS / INVENTORY
     ============================================================ */
  let itemCat = 'All';
  let itemSearch = '';
  function renderItems(el) {
    const cats = ['All', ...new Set(S.state.items.map((i) => i.category))];
    const rows = S.state.items.filter((i) => {
      const okC = itemCat === 'All' || i.category === itemCat;
      const q = itemSearch.toLowerCase();
      const okQ = !q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q) || i.barcode.includes(q);
      return okC && okQ;
    });
    const invVal = S.state.items.reduce((s, i) => s + i.cost * Math.max(0, i.stock), 0);

    el.innerHTML = `
      <div class="module-toolbar">
        <div class="toolbar-filters">
          <select class="select-ctrl" id="itemCatSel">${cats.map((c) => `<option ${itemCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
          <input class="input-ctrl" id="itemSearchInp" placeholder="Search SKU, barcode, name…" value="${esc(itemSearch)}" />
          <span class="badge badge-info">Stock Value: ${S.inr(invVal)}</span>
        </div>
        <div class="actions-cell">
          <button type="button" class="btn-outline btn-sm" id="stockLogBtn">Audit Log</button>
          <button type="button" class="btn-outline btn-sm" id="exportItemsBtn">Export CSV</button>
          <button type="button" class="btn-primary btn-sm" id="addItemBtn">+ Add Item</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>SKU / Barcode</th><th>Item</th><th>Category</th><th class="num">Cost</th><th class="num">MRP</th><th class="num">GST</th><th>Stock</th><th>Expiry</th><th>Actions</th></tr></thead>
            <tbody>
              ${rows.map((i) => {
                const isLow = i.stock <= i.reorder;
                return `
                  <tr>
                    <td class="mono"><strong>${esc(i.sku)}</strong><div style="font-size:10.5px;color:#8a93a1">${esc(i.barcode)}</div></td>
                    <td><strong>${esc(i.name)}</strong> ${i.isRaw ? '<span class="badge badge-neutral">RAW</span>' : ''}</td>
                    <td>${esc(i.category)}</td>
                    <td class="num">${S.inr(i.cost)}</td>
                    <td class="num"><strong>${S.inr(i.price)}</strong></td>
                    <td class="num">${i.gst}%</td>
                    <td>
                      <div class="stock-stepper">
                        <button type="button" data-stk="${esc(i.id)}" data-delta="-1">−</button>
                        <strong class="${isLow ? 'badge badge-danger' : ''}">${i.stock} ${esc(i.unit)}</strong>
                        <button type="button" data-stk="${esc(i.id)}" data-delta="1">+</button>
                      </div>
                    </td>
                    <td class="mono">${esc(i.expiry || '—')}</td>
                    <td class="actions-cell">
                      <button type="button" class="btn-outline btn-xs" data-bc="${esc(i.id)}">Label</button>
                      <button type="button" class="btn-outline btn-xs" data-edit-itm="${esc(i.id)}">Edit</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    $('#itemCatSel', el).addEventListener('change', (e) => { itemCat = e.target.value; renderItems(el); });
    $('#itemSearchInp', el).addEventListener('input', (e) => { itemSearch = e.target.value; renderItems(el); $('#itemSearchInp', el).focus(); });
    $('#addItemBtn', el).addEventListener('click', () => openItemModal());
    $('#exportItemsBtn', el).addEventListener('click', () => { S.exportCSV('vasy-inventory.csv', S.state.items); toast('Exported inventory CSV'); });
    $('#stockLogBtn', el).addEventListener('click', () => openModal({
      eyebrow: 'STOCK AUDIT TRAIL',
      title: 'Recent Stock Movements',
      body: `<table class="data-table"><thead><tr><th>Time</th><th>Item</th><th class="num">Change</th><th>Reason</th></tr></thead><tbody>
        ${S.state.stockLog.map((l) => `<tr><td class="mono">${esc(l.ts)}</td><td><strong>${esc(l.item)}</strong></td><td class="num"><span class="badge ${l.delta >= 0 ? 'badge-success' : 'badge-danger'}">${l.delta >= 0 ? '+' + l.delta : l.delta}</span></td><td>${esc(l.reason)}</td></tr>`).join('')}
      </tbody></table>`
    }));
    $$('[data-stk]', el).forEach((b) => b.addEventListener('click', () => {
      const it = itemById(b.dataset.stk);
      const d = Number(b.dataset.delta);
      if (!it) return;
      it.stock = Math.max(0, it.stock + d);
      logStock(it.name, d, 'Manual Adjustment');
      S.save(); syncChrome(); renderItems(el);
    }));
    $$('[data-edit-itm]', el).forEach((b) => b.addEventListener('click', () => openItemModal(itemById(b.dataset.editItm))));
    $$('[data-bc]', el).forEach((b) => b.addEventListener('click', () => {
      const it = itemById(b.dataset.bc);
      openModal({
        eyebrow: 'BARCODE LABEL',
        title: it.name,
        body: `<div class="barcode-box">
          <div style="font-weight:700;font-size:16px">${esc(S.state.company.name)}</div>
          <div style="font-size:14px;margin-top:4px">${esc(it.name)}</div>
          <div class="barcode-bars"></div>
          <div class="mono" style="letter-spacing:0.18em">${esc(it.barcode)}</div>
          <div style="font-size:20px;font-weight:800;margin-top:8px">MRP ${S.inr(it.price)}</div>
          <small style="color:#8a93a1">Incl. GST ${it.gst}% · Batch ${esc(it.batch)}</small>
        </div>
        <div class="modal-actions"><button type="button" class="btn-primary" onclick="window.print()">Print Label</button></div>`
      });
    }));
  }

  function openItemModal(existing) {
    openModal({
      eyebrow: existing ? 'EDIT ITEM' : 'NEW SKU',
      title: existing ? existing.name : 'Add Inventory Item',
      body: `
        <form id="itmForm" class="form-grid">
          <label class="field form-full">Product Name<input name="name" required value="${esc(existing?.name || '')}" /></label>
          <label class="field">SKU Code<input name="sku" required value="${esc(existing?.sku || 'SKU' + Math.floor(10000 + Math.random() * 90000))}" /></label>
          <label class="field">Barcode<input name="barcode" required value="${esc(existing?.barcode || '8901725' + Math.floor(10000 + Math.random() * 90000))}" /></label>
          <label class="field">Category<select name="category">${['Sweets', 'Namkeen', 'Bakery', 'Beverages', 'Grocery', 'Raw Material'].map((c) => `<option ${existing?.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
          <label class="field">Unit<input name="unit" value="${esc(existing?.unit || 'Box')}" /></label>
          <label class="field">Purchase Cost (₹)<input name="cost" type="number" required value="${existing?.cost ?? 100}" /></label>
          <label class="field">Selling Price / MRP (₹)<input name="price" type="number" required value="${existing?.price ?? 150}" /></label>
          <label class="field">GST %<select name="gst">${[0, 5, 12, 18].map((g) => `<option value="${g}" ${existing?.gst == g ? 'selected' : ''}>${g}%</option>`).join('')}</select></label>
          <label class="field">Stock Qty<input name="stock" type="number" required value="${existing?.stock ?? 25}" /></label>
          <label class="field">Reorder Level<input name="reorder" type="number" required value="${existing?.reorder ?? 10}" /></label>
          <label class="field">Expiry Date<input name="expiry" type="date" value="${esc(existing?.expiry || '2027-06-30')}" /></label>
          <div class="modal-actions form-full">
            <button type="button" class="btn-outline" id="itmCancel">Cancel</button>
            <button type="submit" class="btn-primary">${existing ? 'Save Item' : 'Add SKU'}</button>
          </div>
        </form>
      `,
      onMount: (body) => {
        $('#itmCancel', body).addEventListener('click', closeModal);
        $('#itmForm', body).addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target));
          fd.cost = Number(fd.cost); fd.price = Number(fd.price); fd.gst = Number(fd.gst);
          fd.stock = Number(fd.stock); fd.reorder = Number(fd.reorder);
          fd.isRaw = fd.category === 'Raw Material';
          if (existing) Object.assign(existing, fd);
          else {
            S.state.items.unshift({ id: S.uid('ITM'), hsn: '2106', batch: 'B-2612', sales90d: 0, ...fd });
            logStock(fd.name, fd.stock, 'Opening Stock');
          }
          S.save(); syncChrome(); closeModal(); render(); toast(existing ? 'Item updated' : 'SKU added to inventory');
        });
      }
    });
  }

  /* ============================================================
     7. PRODUCTION (BOM & RECIPES)
     ============================================================ */
  function renderProduction(el) {
    el.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-head">
            <div><h3>Bill of Materials (Recipes)</h3><p>Deducts raw materials &amp; adds finished stock automatically</p></div>
          </div>
          ${S.state.recipes.map((r) => {
            const out = itemById(r.outputItemId);
            return `
              <div style="border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:12px">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
                  <div>
                    <strong>${esc(r.name)}</strong>
                    <div style="font-size:12px;color:#5b6472">Output: ${r.outputQty} ${esc(out?.unit || 'units')} of ${esc(out?.name || '')}</div>
                  </div>
                  <button type="button" class="btn-primary btn-xs" data-run-bom="${esc(r.id)}">Run Batch</button>
                </div>
                <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">
                  ${r.ingredients.map((ing) => {
                    const it = itemById(ing.itemId);
                    return `<span class="badge badge-neutral">${esc(it?.name || ing.itemId)}: ${ing.qty} ${esc(it?.unit || '')}</span>`;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="card">
          <div class="card-head"><div><h3>Production History</h3><p>Completed batches &amp; costing</p></div></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Batch</th><th>Recipe</th><th class="num">Qty</th><th class="num">Cost</th><th>Date</th></tr></thead>
              <tbody>
                ${S.state.productionRuns.map((pr) => `
                  <tr>
                    <td class="mono"><strong>${esc(pr.batchNo)}</strong></td>
                    <td>${esc(pr.recipeName)}</td>
                    <td class="num">${pr.qtyProduced}</td>
                    <td class="num">${S.inr(pr.totalCost)}</td>
                    <td class="mono">${esc(pr.date)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    $$('[data-run-bom]', el).forEach((b) => b.addEventListener('click', () => {
      const rec = S.state.recipes.find((r) => r.id === b.dataset.runBom);
      if (!rec) return;
      let cost = 0;
      for (const ing of rec.ingredients) {
        const it = itemById(ing.itemId);
        if (!it || it.stock < ing.qty) {
          return toast(`Insufficient stock: ${it?.name || ing.itemId}`);
        }
        cost += it.cost * ing.qty;
      }
      rec.ingredients.forEach((ing) => {
        const it = itemById(ing.itemId);
        it.stock = Number((it.stock - ing.qty).toFixed(2));
        logStock(it.name, -ing.qty, `BOM Consumption (${rec.name})`);
      });
      const out = itemById(rec.outputItemId);
      out.stock += rec.outputQty;
      logStock(out.name, +rec.outputQty, `Production Batch (${rec.name})`);
      S.state.productionRuns.unshift({
        id: S.uid('PRD'), date: S.today(), recipeId: rec.id, recipeName: rec.name,
        batchNo: `B-${Date.now().toString().slice(-4)}`, qtyProduced: rec.outputQty,
        wastage: 0.2, totalCost: Math.round(cost), outletId: 'OUT-4', status: 'Completed'
      });
      S.save(); syncChrome(); renderProduction(el);
      toast(`Produced ${rec.outputQty} ${out.unit} of ${out.name}!`);
    }));
  }

  /* ============================================================
     8. PURCHASE ORDERS & GRN
     ============================================================ */
  function renderPurchase(el) {
    el.innerHTML = `
      <div class="module-toolbar">
        <div class="toolbar-filters"><span class="badge badge-info">${S.state.purchases.length} Purchase Orders</span></div>
        <button type="button" class="btn-primary btn-sm" id="newPoBtn">+ Create Purchase Order</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>PO #</th><th>Date</th><th>Supplier</th><th>Items</th><th class="num">Total</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${S.state.purchases.map((p) => `
                <tr>
                  <td class="mono"><strong>${esc(p.id)}</strong></td>
                  <td class="mono">${esc(p.date)}</td>
                  <td>${esc(p.supplierName)}</td>
                  <td>${p.lines.length} item(s)</td>
                  <td class="num"><strong>${S.inr(p.total)}</strong></td>
                  <td><span class="badge ${p.status === 'Received' ? 'badge-success' : p.status === 'Ordered' ? 'badge-info' : 'badge-warning'}">${esc(p.status)}</span></td>
                  <td class="actions-cell">
                    ${p.status === 'Draft' ? `<button type="button" class="btn-outline btn-xs" data-po-step="${esc(p.id)}" data-next="Ordered">Mark Ordered</button>` : ''}
                    ${p.status !== 'Received' ? `<button type="button" class="btn-primary btn-xs" data-po-step="${esc(p.id)}" data-next="Received">Receive GRN</button>` : '<span style="font-size:12px;color:#168754;font-weight:600">✓ Stocked</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    $$('[data-po-step]', el).forEach((b) => b.addEventListener('click', () => {
      const po = S.state.purchases.find((p) => p.id === b.dataset.poStep);
      const next = b.dataset.next;
      if (!po) return;
      po.status = next;
      if (next === 'Received') {
        po.lines.forEach((l) => {
          const it = itemById(l.itemId);
          if (it) { it.stock += Number(l.qty); logStock(it.name, +l.qty, `GRN ${po.id}`); }
        });
        toast(`GRN received — stock updated for ${po.id}`);
      } else {
        toast(`${po.id} marked as Ordered`);
      }
      S.save(); syncChrome(); renderPurchase(el);
    }));

    $('#newPoBtn', el).addEventListener('click', () => {
      const suppliers = S.state.contacts.filter((c) => c.type === 'Supplier');
      openModal({
        eyebrow: 'NEW PURCHASE ORDER',
        title: 'Create Supplier PO',
        body: `
          <form id="poForm" class="form-grid">
            <label class="field form-full">Supplier<select name="supplierId">${suppliers.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select></label>
            <label class="field form-full">Item to Reorder<select name="itemId">${S.state.items.map((i) => `<option value="${esc(i.id)}">${esc(i.name)} (${i.stock} left · ${S.inr(i.cost)} cost)</option>`).join('')}</select></label>
            <label class="field">Quantity<input name="qty" type="number" min="1" value="20" required /></label>
            <label class="field">Deliver To<select name="outletId">${S.state.outlets.map((o) => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('')}</select></label>
            <div class="modal-actions form-full"><button type="submit" class="btn-primary">Create PO</button></div>
          </form>
        `,
        onMount: (body) => $('#poForm', body).addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target));
          const sup = S.state.contacts.find((c) => c.id === fd.supplierId);
          const it = itemById(fd.itemId);
          const qty = Number(fd.qty);
          const subtotal = qty * it.cost;
          const gst = Math.round((subtotal * it.gst) / 100);
          S.state.purchases.unshift({
            id: S.uid('PO'), date: S.today(), supplierId: sup.id, supplierName: sup.name,
            outletId: fd.outletId, status: 'Draft', subtotal, gst, total: subtotal + gst,
            lines: [{ itemId: it.id, name: it.name, qty, cost: it.cost, gst: it.gst }]
          });
          S.save(); closeModal(); renderPurchase(el); toast('Purchase Order created');
        })
      });
    });
  }

  /* ============================================================
     9. SALES & INVOICES
     ============================================================ */
  let invFilter = 'All';
  function renderSales(el) {
    const list = S.state.invoices.filter((i) => invFilter === 'All' || i.status === invFilter);
    el.innerHTML = `
      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div class="seg-toggle">
            ${['All', 'Paid', 'Unpaid'].map((s) => `<button type="button" class="${invFilter === s ? 'is-active' : ''}" data-ifilt="${s}">${s}</button>`).join('')}
          </div>
        </div>
        <div class="actions-cell">
          <button type="button" class="btn-outline btn-sm" id="expSalesBtn">Export CSV</button>
          <button type="button" class="btn-primary btn-sm" id="newInvBtn">+ New Invoice</button>
        </div>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Invoice #</th><th>Date</th><th>Customer</th><th>Outlet</th><th>Channel</th><th class="num">GST</th><th class="num">Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${list.map((inv) => `
                <tr>
                  <td class="mono"><strong>${esc(inv.id)}</strong></td>
                  <td class="mono">${esc(inv.date)}</td>
                  <td>${esc(inv.customerName)}</td>
                  <td>${esc(outletName(inv.outletId).replace(' Flagship', '').replace(' Outlet', ''))}</td>
                  <td><span class="badge badge-info">${esc(inv.channel)}</span></td>
                  <td class="num">${S.inr(inv.gst)}</td>
                  <td class="num"><strong>${S.inr(inv.total)}</strong></td>
                  <td><span class="badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-warning'}">${esc(inv.status)}</span></td>
                  <td class="actions-cell">
                    ${inv.status !== 'Paid' ? `<button type="button" class="btn-primary btn-xs" data-mark-paid="${esc(inv.id)}">Mark Paid</button>` : ''}
                    <button type="button" class="btn-outline btn-xs" data-print-inv="${esc(inv.id)}">Print</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    $$('[data-ifilt]', el).forEach((b) => b.addEventListener('click', () => { invFilter = b.dataset.ifilt; renderSales(el); }));
    $('#newInvBtn', el).addEventListener('click', () => openNewInvoiceModal());
    $('#expSalesBtn', el).addEventListener('click', () => { S.exportCSV('vasy-sales.csv', S.state.invoices); toast('Exported sales CSV'); });
    $$('[data-mark-paid]', el).forEach((b) => b.addEventListener('click', () => {
      const inv = S.state.invoices.find((x) => x.id === b.dataset.markPaid);
      if (inv) { inv.status = 'Paid'; S.save(); syncChrome(); renderSales(el); toast(`${inv.id} marked Paid`); }
    }));
    $$('[data-print-inv]', el).forEach((b) => b.addEventListener('click', () => {
      const inv = S.state.invoices.find((x) => x.id === b.dataset.printInv);
      if (inv) openPrintInvoice(inv);
    }));
  }

  function openNewInvoiceModal() {
    const customers = S.state.contacts.filter((c) => c.type === 'Customer');
    const sellable = S.state.items.filter((i) => !i.isRaw);
    openModal({
      eyebrow: 'NEW GST INVOICE',
      title: 'Create Sales Invoice',
      wide: true,
      body: `
        <form id="invForm" class="form-grid">
          <label class="field">Customer<select name="customerId">${customers.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
          <label class="field">Outlet<select name="outletId">${S.state.outlets.filter((o) => o.type === 'Retail Store').map((o) => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('')}</select></label>
          <label class="field form-full">Item<select name="itemId">${sellable.map((i) => `<option value="${esc(i.id)}">${esc(i.name)} — ${S.inr(i.price)} (GST ${i.gst}% · ${i.stock} left)</option>`).join('')}</select></label>
          <label class="field">Quantity<input name="qty" type="number" min="1" value="2" required /></label>
          <label class="field">Payment Mode<select name="paymentMode"><option>UPI</option><option>Bank</option><option>Card</option><option>Cash</option></select></label>
          <label class="field">Status<select name="status"><option>Paid</option><option>Unpaid</option></select></label>
          <label class="field">Discount (₹)<input name="discount" type="number" min="0" value="0" /></label>
          <div class="modal-actions form-full">
            <button type="button" class="btn-outline" id="invCancel">Cancel</button>
            <button type="submit" class="btn-primary">Generate Invoice</button>
          </div>
        </form>
      `,
      onMount: (body) => {
        $('#invCancel', body).addEventListener('click', closeModal);
        $('#invForm', body).addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target));
          const cust = S.state.contacts.find((c) => c.id === fd.customerId);
          const it = itemById(fd.itemId);
          const qty = Number(fd.qty);
          const discount = Number(fd.discount || 0);
          const subtotal = it.price * qty;
          const taxable = Math.max(0, subtotal - discount);
          const gst = Math.round((taxable * it.gst) / 100);
          const total = taxable + gst;
          const inv = {
            id: `INV-${Math.floor(1050 + Math.random() * 8900)}`, date: S.today(),
            customerId: cust.id, customerName: cust.name, outletId: fd.outletId,
            channel: 'B2B', paymentMode: fd.paymentMode, status: fd.status,
            subtotal, discount, gst, total,
            lines: [{ itemId: it.id, name: it.name, qty, price: it.price, cost: it.cost, gst: it.gst }]
          };
          it.stock = Math.max(0, it.stock - qty);
          it.sales90d = (it.sales90d || 0) + qty;
          logStock(it.name, -qty, `Invoice ${inv.id}`);
          S.state.invoices.unshift(inv);
          S.save(); syncChrome(); closeModal(); navigate('sales'); toast(`Created ${inv.id} (${S.inr(total)})`);
        });
      }
    });
  }

  function openPrintInvoice(inv) {
    openModal({
      eyebrow: 'GST TAX INVOICE',
      title: inv.id,
      wide: true,
      body: `
        <div class="print-invoice">
          <div class="pi-top">
            <div>
              <strong style="font-size:20px">${esc(S.state.company.name)}</strong>
              <div style="font-size:12px;color:#5b6472">${esc(S.state.company.address)}</div>
              <div class="mono" style="font-size:11.5px;margin-top:4px">GSTIN: ${esc(S.state.company.gstin)}</div>
            </div>
            <div style="text-align:right">
              <div style="font-weight:800;font-size:18px;color:#0f6d99">${esc(inv.id)}</div>
              <div class="mono" style="font-size:12px">Date: ${esc(inv.date)}</div>
              <div style="margin-top:4px"><span class="badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-warning'}">${esc(inv.status)} · ${esc(inv.paymentMode)}</span></div>
            </div>
          </div>
          <div style="margin-bottom:14px;font-size:13px"><strong>Billed To:</strong> ${esc(inv.customerName)} · ${esc(outletName(inv.outletId))}</div>
          <table class="data-table">
            <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">GST</th><th class="num">Amount</th></tr></thead>
            <tbody>
              ${(inv.lines || []).map((l) => `<tr><td>${esc(l.name)}</td><td class="num">${l.qty}</td><td class="num">${S.inr(l.price)}</td><td class="num">${l.gst}%</td><td class="num"><strong>${S.inr(l.qty * l.price)}</strong></td></tr>`).join('')}
            </tbody>
          </table>
          <div style="max-width:260px;margin-left:auto;margin-top:14px;font-size:13px">
            <div class="sum-row"><span>Subtotal</span><strong>${S.inr(inv.subtotal)}</strong></div>
            <div class="sum-row"><span>Discount</span><strong>- ${S.inr(inv.discount || 0)}</strong></div>
            <div class="sum-row"><span>CGST + SGST</span><strong>${S.inr(inv.gst)}</strong></div>
            <div class="sum-total" style="font-size:16px"><span>Grand Total</span><strong>${S.inr(inv.total)}</strong></div>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-outline" onclick="navigator.clipboard?.writeText('Invoice ${inv.id}: ${S.inr(inv.total)}')">Copy WhatsApp Link</button>
          <button type="button" class="btn-primary" onclick="window.print()">Print Invoice</button>
        </div>
      `
    });
  }

  /* ============================================================
     10. POINT OF SALE (LIVE CONNECTED TO STORE)
     ============================================================ */
  function calcPosTotals() {
    let subtotal = 0;
    let gst = 0;
    posState.cart.forEach((qty, id) => {
      const it = itemById(id);
      if (!it || qty <= 0) return;
      subtotal += it.price * qty;
      gst += (it.price * qty * it.gst) / 100;
    });
    let discount = 0;
    const cpn = S.state.coupons.find((c) => c.code.toUpperCase() === posState.coupon.toUpperCase() && c.status === 'Active');
    if (cpn && subtotal >= cpn.minOrder) {
      discount = cpn.type === 'percent' ? Math.min((subtotal * cpn.value) / 100, cpn.maxDiscount) : cpn.value;
    }
    const cust = S.state.contacts.find((c) => c.id === posState.customerId);
    const ptsDiscount = posState.redeemPts && cust ? Math.min(cust.points * 0.25, 200, Math.max(0, subtotal - discount)) : 0;
    discount = Math.round(discount + ptsDiscount);
    const ratio = subtotal > 0 ? Math.max(0, subtotal - discount) / subtotal : 0;
    gst = Math.round(gst * ratio);
    const total = Math.max(0, Math.round(subtotal - discount + gst));
    return { subtotal, discount, gst, total, cpn };
  }

  function checkoutPOS(method) {
    const t = calcPosTotals();
    if (!posState.cart.size || t.total <= 0) return toast('Add items to the bill first');
    const lines = [];
    posState.cart.forEach((qty, id) => {
      const it = itemById(id);
      if (!it) return;
      lines.push({ itemId: it.id, name: it.name, qty, price: it.price, cost: it.cost, gst: it.gst });
      it.stock = Math.max(0, it.stock - qty);
      it.sales90d = (it.sales90d || 0) + qty;
      logStock(it.name, -qty, `POS Sale (${method})`);
    });
    const cust = S.state.contacts.find((c) => c.id === posState.customerId) || { id: 'WALKIN', name: 'Walk-in Customer', points: 0 };
    if (cust.id !== 'WALKIN') {
      if (posState.redeemPts) cust.points = Math.max(0, cust.points - 400);
      cust.points += Math.round(t.total / 25);
    }
    const inv = {
      id: `POS-${Math.floor(2000 + Math.random() * 7999)}`,
      date: S.today(), customerId: cust.id, customerName: cust.name,
      outletId: S.state.activeOutletId === 'all' ? 'OUT-1' : S.state.activeOutletId,
      channel: 'POS', paymentMode: method, status: 'Paid',
      subtotal: t.subtotal, discount: t.discount, gst: t.gst, total: t.total, lines
    };
    S.state.invoices.unshift(inv);
    posState.cart.clear();
    posState.coupon = '';
    posState.redeemPts = false;
    S.save(); syncChrome();
    renderPOS($('#erpContent'));
    toast(`✓ Paid ${S.inr(inv.total)} via ${method} — ${inv.id} created!`);
    openPrintInvoice(inv);
  }

  function renderPOS(el) {
    const sellable = S.state.items.filter((i) => !i.isRaw);
    const cats = ['all', ...new Set(sellable.map((i) => i.category))];
    const filtered = sellable.filter((i) => {
      const okC = posState.cat === 'all' || i.category === posState.cat;
      const q = posState.search.toLowerCase();
      return okC && (!q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q) || i.barcode.includes(q));
    });
    const customers = S.state.contacts.filter((c) => c.type === 'Customer');
    const t = calcPosTotals();

    el.innerHTML = `
      <div class="pos-grid">
        <div class="pos-pane">
          <div class="pos-header-bar">
            <div class="seg-toggle">
              ${['Walk In', 'Delivery'].map((m) => `<button type="button" class="${posState.mode === m ? 'is-active' : ''}" data-pmode="${m}">${m}</button>`).join('')}
            </div>
            <select class="select-ctrl" id="posCustSel" style="height:34px">
              ${customers.map((c) => `<option value="${esc(c.id)}" ${posState.customerId === c.id ? 'selected' : ''}>${esc(c.name)} (${c.points} pts)</option>`).join('')}
            </select>
          </div>
          <div class="table-wrap" style="max-height:260px;overflow-y:auto">
            <table class="data-table">
              <thead><tr><th>Item</th><th>Qty</th><th class="num">Amount</th></tr></thead>
              <tbody>
                ${posState.cart.size ? Array.from(posState.cart.entries()).map(([id, qty]) => {
                  const it = itemById(id);
                  if (!it) return '';
                  return `<tr><td><strong>${esc(it.name)}</strong><div class="mono" style="font-size:10.5px;color:#8a93a1">GST ${it.gst}% · ${S.inr(it.price)}</div></td>
                    <td><div class="stock-stepper"><button type="button" data-pq="${esc(id)}" data-pd="-1">−</button><span>${qty}</span><button type="button" data-pq="${esc(id)}" data-pd="1">+</button></div></td>
                    <td class="num"><strong>${S.inr(it.price * qty)}</strong></td></tr>`;
                }).join('') : '<tr><td colspan="3" style="text-align:center;color:#8a93a1;padding:24px">Click products on the right to build a bill</td></tr>'}
              </tbody>
            </table>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px">
            <input class="input-ctrl" id="posCouponInp" placeholder="Coupon (${S.state.coupons.map((c) => c.code).join(' / ')})" value="${esc(posState.coupon)}" style="flex:1;height:36px" />
            <button type="button" class="btn-outline btn-sm" id="posApplyCpn">Apply</button>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin-top:8px;color:#5b6472">
            <input type="checkbox" id="posRedeemChk" ${posState.redeemPts ? 'checked' : ''} /> Redeem loyalty points (up to ₹200 off)
          </label>
          <div class="pos-summary">
            <div class="sum-row"><span>Subtotal</span><strong>${S.inr(t.subtotal)}</strong></div>
            <div class="sum-row"><span>Discount ${t.cpn ? `(${t.cpn.code})` : ''}</span><strong style="color:#168754">- ${S.inr(t.discount)}</strong></div>
            <div class="sum-row"><span>GST (CGST+SGST)</span><strong>${S.inr(t.gst)}</strong></div>
            <div class="sum-total"><span>Amount Due</span><strong>${S.inr(t.total)}</strong></div>
          </div>
          <div class="pay-btn-row">
            <button type="button" class="btn-primary btn-sm" data-pay="UPI">UPI (F5)</button>
            <button type="button" class="btn-outline btn-sm" data-pay="Card">Card (F3)</button>
            <button type="button" class="btn-outline btn-sm" data-pay="Cash">Cash (F4)</button>
            <button type="button" class="btn-outline btn-sm" data-pay="Split">Split (F12)</button>
          </div>
        </div>

        <div class="pos-pane">
          <div class="pos-header-bar">
            <input class="input-ctrl" id="posSearchInp" placeholder="Scan barcode or search product…" value="${esc(posState.search)}" style="width:100%" />
          </div>
          <div class="pos-cat-row">
            ${cats.map((c) => `<button type="button" class="pill-btn ${posState.cat === c ? 'is-active' : ''}" data-pcat="${esc(c)}">${c === 'all' ? 'All Items' : esc(c)}</button>`).join('')}
          </div>
          <div class="pos-items-grid">
            ${filtered.map((i) => `
              <button type="button" class="pos-tile ${i.stock <= 0 ? 'is-out' : ''}" data-padd="${esc(i.id)}" ${i.stock <= 0 ? 'disabled' : ''}>
                <span class="sku-tag">${esc(i.sku)}</span>
                <strong>${esc(i.name)}</strong>
                <small>${i.stock} ${esc(i.unit)} · GST ${i.gst}%</small>
                <div class="pos-tile-foot"><span>${S.inr(i.price)}</span><span class="pos-plus">+</span></div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    $$('[data-pmode]', el).forEach((b) => b.addEventListener('click', () => { posState.mode = b.dataset.pmode; renderPOS(el); }));
    $('#posCustSel', el).addEventListener('change', (e) => { posState.customerId = e.target.value; renderPOS(el); });
    $('#posSearchInp', el).addEventListener('input', (e) => { posState.search = e.target.value; renderPOS(el); $('#posSearchInp', el).focus(); });
    $$('[data-pcat]', el).forEach((b) => b.addEventListener('click', () => { posState.cat = b.dataset.pcat; renderPOS(el); }));
    $$('[data-padd]', el).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.padd;
      const it = itemById(id);
      const cur = posState.cart.get(id) || 0;
      if (it && cur < it.stock) posState.cart.set(id, cur + 1);
      else toast(`Only ${it.stock} in stock`);
      renderPOS(el);
    }));
    $$('[data-pq]', el).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.pq;
      const next = (posState.cart.get(id) || 0) + Number(b.dataset.pd);
      if (next <= 0) posState.cart.delete(id); else posState.cart.set(id, next);
      renderPOS(el);
    }));
    $('#posApplyCpn', el).addEventListener('click', () => {
      posState.coupon = $('#posCouponInp', el).value.trim().toUpperCase();
      renderPOS(el);
    });
    $('#posRedeemChk', el).addEventListener('change', (e) => { posState.redeemPts = e.target.checked; renderPOS(el); });
    $$('[data-pay]', el).forEach((b) => b.addEventListener('click', () => checkoutPOS(b.dataset.pay)));
  }

  /* ============================================================
     11. CRM & LOYALTY
     ============================================================ */
  function renderCRM(el) {
    const customers = S.state.contacts.filter((c) => c.type === 'Customer');
    el.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-head">
            <div><h3>Coupons &amp; Offers</h3><p>Active codes automatically work inside Point of Sale</p></div>
            <button type="button" class="btn-primary btn-xs" id="addCpnBtn">+ New Coupon</button>
          </div>
          ${S.state.coupons.map((c) => `
            <div class="notif-row">
              <div>
                <strong class="mono" style="color:#0f6d99">${esc(c.code)}</strong>
                <div style="font-size:12px;color:#5b6472">${esc(c.desc)}</div>
              </div>
              <span class="badge badge-success">${esc(c.status)}</span>
            </div>
          `).join('')}
        </div>
        <div class="card">
          <div class="card-head"><div><h3>Loyalty Leaderboard</h3><p>1 point earned per ₹25 spent at POS</p></div></div>
          <table class="data-table">
            <thead><tr><th>Customer</th><th>Tier</th><th class="num">Points</th></tr></thead>
            <tbody>
              ${customers.sort((a, b) => b.points - a.points).map((c) => `
                <tr><td><strong>${esc(c.name)}</strong></td><td><span class="badge badge-info">${esc(c.tier)}</span></td><td class="num"><strong>${c.points}</strong></td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    $('#addCpnBtn', el).addEventListener('click', () => openModal({
      eyebrow: 'NEW PROMO',
      title: 'Create POS Coupon',
      body: `
        <form id="cpnForm" class="form-grid">
          <label class="field">Code<input name="code" required placeholder="DIWALI20" style="text-transform:uppercase" /></label>
          <label class="field">Type<select name="type"><option value="percent">Percent (%)</option><option value="flat">Flat (₹)</option></select></label>
          <label class="field">Discount Value<input name="value" type="number" required value="15" /></label>
          <label class="field">Min. Order (₹)<input name="minOrder" type="number" required value="500" /></label>
          <label class="field form-full">Max Discount (₹)<input name="maxDiscount" type="number" value="300" /></label>
          <div class="modal-actions form-full"><button type="submit" class="btn-primary">Publish Coupon</button></div>
        </form>
      `,
      onMount: (body) => $('#cpnForm', body).addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target));
        const code = fd.code.toUpperCase();
        S.state.coupons.unshift({
          code, type: fd.type, value: Number(fd.value), minOrder: Number(fd.minOrder),
          maxDiscount: Number(fd.maxDiscount || fd.value), status: 'Active',
          desc: `${fd.type === 'percent' ? fd.value + '%' : '₹' + fd.value} off on orders above ₹${fd.minOrder}`
        });
        S.save(); closeModal(); renderCRM(el); toast(`Coupon ${code} is now live in POS!`);
      })
    }));
  }

  /* ============================================================
     12. ACCOUNTING & GST
     ============================================================ */
  function renderAccounting(el) {
    const m = S.computeMetrics();
    const slabs = [0, 5, 12, 18].map((slab) => {
      let taxable = 0;
      S.state.invoices.forEach((inv) => {
        const ratio = inv.subtotal > 0 ? Math.max(0, inv.subtotal - Number(inv.discount || 0)) / inv.subtotal : 0;
        (inv.lines || []).forEach((l) => {
          if (Number(l.gst) === slab) taxable += l.price * l.qty * ratio;
        });
      });
      taxable = Math.round(taxable);
      return { slab, taxable, gst: Math.round((taxable * slab) / 100) };
    });

    el.innerHTML = `
      <div class="sub-tabs">
        <button type="button" class="${accTab === 'overview' ? 'is-active' : ''}" data-atab="overview">P&amp;L Overview</button>
        <button type="button" class="${accTab === 'expenses' ? 'is-active' : ''}" data-atab="expenses">Expenses</button>
        <button type="button" class="${accTab === 'gst' ? 'is-active' : ''}" data-atab="gst">GST Summary</button>
      </div>
      ${accTab === 'overview' ? `
        <div class="grid-4 mb-16">
          <div class="kpi-card"><div class="kpi-label">Revenue (Incl. GST)</div><div class="kpi-value">${S.inr(m.totalSales)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Gross Profit</div><div class="kpi-value">${S.inr(m.grossProfit)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Operating Expenses</div><div class="kpi-value">${S.inr(m.totalExpenses)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Net GST Payable</div><div class="kpi-value">${S.inr(m.netGstPayable)}</div></div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Profit &amp; Loss Snapshot</h3></div>
          <table class="data-table">
            <tbody>
              <tr><td>Gross Sales Revenue</td><td class="num"><strong>${S.inr(m.totalSales)}</strong></td></tr>
              <tr><td>Less: Output GST Liability</td><td class="num">- ${S.inr(m.outputGst)}</td></tr>
              <tr><td>Less: Cost of Goods Sold (COGS)</td><td class="num">- ${S.inr(m.totalSales - m.outputGst - m.grossProfit)}</td></tr>
              <tr><td><strong>Gross Profit</strong></td><td class="num"><strong>${S.inr(m.grossProfit)}</strong></td></tr>
              <tr><td>Less: Operating Expenses (${S.state.expenses.length} vouchers)</td><td class="num">- ${S.inr(m.totalExpenses)}</td></tr>
              <tr><td><strong>Net Operating Profit / Loss</strong></td><td class="num"><strong style="color:${m.exactNet >= 0 ? '#168754' : '#d9383e'}">${S.inr(m.exactNet)}</strong></td></tr>
            </tbody>
          </table>
        </div>
      ` : accTab === 'expenses' ? `
        <div class="module-toolbar">
          <span class="badge badge-info">Total: ${S.inr(m.totalExpenses)}</span>
          <button type="button" class="btn-primary btn-sm" id="addExpBtn">+ Record Expense</button>
        </div>
        <div class="card"><table class="data-table">
          <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Mode</th><th class="num">Amount</th></tr></thead>
          <tbody>${S.state.expenses.map((e) => `<tr><td class="mono">${esc(e.date)}</td><td><span class="badge badge-neutral">${esc(e.category)}</span></td><td>${esc(e.note)}</td><td>${esc(e.mode)}</td><td class="num"><strong>${S.inr(e.amount)}</strong></td></tr>`).join('')}</tbody>
        </table></div>
      ` : `
        <div class="grid-3 mb-16">
          <div class="kpi-card"><div class="kpi-label">Output GST (GSTR-1)</div><div class="kpi-value">${S.inr(m.outputGst)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Input GST Credit (GSTR-2B)</div><div class="kpi-value">${S.inr(m.inputGst)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Net Payable (GSTR-3B)</div><div class="kpi-value">${S.inr(m.netGstPayable)}</div></div>
        </div>
        <div class="card"><table class="data-table">
          <thead><tr><th>Tax Slab</th><th class="num">Taxable Value</th><th class="num">CGST</th><th class="num">SGST</th><th class="num">Total GST</th></tr></thead>
          <tbody>${slabs.map((s) => `<tr><td><strong>${s.slab}% GST</strong></td><td class="num">${S.inr(s.taxable)}</td><td class="num">${S.inr(s.gst / 2)}</td><td class="num">${S.inr(s.gst / 2)}</td><td class="num"><strong>${S.inr(s.gst)}</strong></td></tr>`).join('')}</tbody>
        </table></div>
      `}
    `;
    $$('[data-atab]', el).forEach((b) => b.addEventListener('click', () => { accTab = b.dataset.atab; renderAccounting(el); }));
    $('#addExpBtn', el)?.addEventListener('click', () => openModal({
      eyebrow: 'EXPENSE VOUCHER',
      title: 'Record Business Expense',
      body: `
        <form id="expForm" class="form-grid">
          <label class="field">Category<select name="category"><option>Rent &amp; Utilities</option><option>Payroll</option><option>Marketing</option><option>Logistics</option><option>Maintenance</option></select></label>
          <label class="field">Payment Mode<select name="mode"><option>Bank</option><option>UPI</option><option>Cash</option></select></label>
          <label class="field form-full">Description<input name="note" required placeholder="e.g., Electricity bill Dec" /></label>
          <label class="field">Amount (₹)<input name="amount" type="number" min="1" required /></label>
          <label class="field">Date<input name="date" type="date" value="${S.today()}" /></label>
          <div class="modal-actions form-full"><button type="submit" class="btn-primary">Save Expense</button></div>
        </form>
      `,
      onMount: (body) => $('#expForm', body).addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target));
        S.state.expenses.unshift({ id: S.uid('EXP'), outletId: 'OUT-1', ...fd, amount: Number(fd.amount) });
        S.save(); closeModal(); renderAccounting(el); toast('Expense recorded');
      })
    }));
  }

  /* ============================================================
     13. REPORTS / ANALYTICS
     ============================================================ */
  function renderReports(el) {
    const catSales = {};
    const skuSales = {};
    S.state.invoices.forEach((inv) => (inv.lines || []).forEach((l) => {
      const it = itemById(l.itemId);
      const cat = it?.category || 'Other';
      catSales[cat] = (catSales[cat] || 0) + l.price * l.qty;
      skuSales[l.name] = (skuSales[l.name] || 0) + l.qty;
    }));
    const maxCat = Math.max(1, ...Object.values(catSales));
    const topSkus = Object.entries(skuSales).sort((a, b) => b[1] - a[1]).slice(0, 6);

    el.innerHTML = `
      <div class="quick-actions">
        <button type="button" class="btn-outline btn-sm" id="expR1">Export Sales CSV</button>
        <button type="button" class="btn-outline btn-sm" id="expR2">Export Inventory CSV</button>
        <button type="button" class="btn-outline btn-sm" id="expR3">Export Expenses CSV</button>
        <button type="button" class="btn-outline btn-sm" id="expR4">Export Contacts CSV</button>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h3>Sales by Category</h3></div>
          <div class="horiz-bars">
            ${Object.entries(catSales).sort((a, b) => b[1] - a[1]).map(([k, v]) => `
              <div class="hbar-row"><span>${esc(k)}</span><div class="hbar-track"><i style="width:${Math.round((v / maxCat) * 100)}%"></i></div><strong>${S.inr(v)}</strong></div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Top-Selling SKUs</h3></div>
          <table class="data-table">
            <thead><tr><th>Product</th><th class="num">Units Sold</th></tr></thead>
            <tbody>${topSkus.map(([name, qty]) => `<tr><td><strong>${esc(name)}</strong></td><td class="num">${qty}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
    $('#expR1', el).addEventListener('click', () => { S.exportCSV('vasy-sales.csv', S.state.invoices); toast('Downloaded sales CSV'); });
    $('#expR2', el).addEventListener('click', () => { S.exportCSV('vasy-inventory.csv', S.state.items); toast('Downloaded inventory CSV'); });
    $('#expR3', el).addEventListener('click', () => { S.exportCSV('vasy-expenses.csv', S.state.expenses); toast('Downloaded expenses CSV'); });
    $('#expR4', el).addEventListener('click', () => { S.exportCSV('vasy-contacts.csv', S.state.contacts); toast('Downloaded contacts CSV'); });
  }

  /* ---------- Render Dispatcher ---------- */
  const RENDERERS = {
    dashboard: renderDashboard,
    vina: renderVina,
    contacts: renderContacts,
    users: renderUsers,
    outlets: renderOutlets,
    items: renderItems,
    production: renderProduction,
    purchase: renderPurchase,
    sales: renderSales,
    pos: renderPOS,
    crm: renderCRM,
    accounting: renderAccounting,
    reports: renderReports
  };

  function render() {
    syncChrome();
    const container = $('#erpContent');
    (RENDERERS[currentRoute] || renderDashboard)(container);
  }

  const initial = (window.location.hash || '#dashboard').slice(1);
  navigate(ROUTES[initial] ? initial : 'dashboard');
  window.addEventListener('hashchange', () => {
    const h = (window.location.hash || '#dashboard').slice(1);
    if (ROUTES[h] && h !== currentRoute) navigate(h);
  });
})();
