/* ============================================================
   VASY.AI CLONE — INTERACTIVE APPLICATION LOGIC
   ============================================================ */

(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const formatINR = (num) =>
    '₹' + Number(num).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2600);
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-toast]');
    if (t) {
      e.preventDefault();
      showToast(t.dataset.toast);
    }
  });

  /* ---------- Sticky Navbar, Hover Pill & Mega Dropdown ---------- */
  const navBar = $('#navBar');
  const backToTop = $('#backToTop');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navBar?.classList.toggle('is-floating', y > 24);
    backToTop?.classList.toggle('is-visible', y > 420);
  });
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const navWrap = $('#navLinksWrap');
  const hoverPill = $('#navHoverPill');
  const navTriggers = $$('.nav-trigger', navWrap || document);
  const megaDropdown = $('#megaDropdown');

  const MEGA_MENUS = {
    solutions: {
      items: [
        ['POS Software', 'Smooth checkout that never slows your counter'],
        ['ERP Platform', 'One system that keeps every department in sync'],
        ['Accounting & GST', 'Clear finances with E-Invoicing & GSTR readiness'],
        ['Inventory Management', 'Real-time stock control across outlets'],
        ['CRM & Loyalty', 'Retain customers using points & WhatsApp offers'],
        ['Omnichannel E-Com', 'Sell online, offline, and marketplaces together'],
        ['Smart Retail', 'AI-driven intelligence for smarter decisions'],
        ['Confecto', 'Specialized ERP for sweets, namkeen & bakeries']
      ],
      foot: 'Our experts will map Vasy directly to your business workflows.'
    },
    industries: {
      items: [
        ['Apparel & Footwear', 'Size, color & season variant management'],
        ['Supermarket & Grocery', 'High-volume billing & expiry alerts'],
        ['Bakery & Sweet Shops', 'Batch-wise inventory & recipe control'],
        ['Hypermarket & Dept.', 'Centralized multi-counter operations'],
        ['FMCG Manufacturing', 'Production planning & batch dispatch'],
        ['Wholesale & Distribution', 'B2B orders, e-way bills & credit control']
      ],
      foot: 'Built for 36+ retail formats and 7+ manufacturing sectors.'
    },
    bybusiness: {
      items: [
        ['Enterprise ERP', 'Unify complex operations across your enterprise'],
        ['Multi-Store Retail', 'Manage every store from one centralized dashboard'],
        ['Retail Franchise', 'Standardize and scale your franchise network'],
        ['Small Business', 'Simplify daily billing, stock, and GST filing']
      ],
      foot: 'Scales smoothly from a single counter to 500+ outlets.'
    },
    features: {
      items: [
        ['Barcode & Labels', 'Instant product identification & error-free tracking'],
        ['Fast GST Billing', 'Hybrid online + offline billing with split payments'],
        ['E-Invoicing & E-Way', 'Compliance-ready invoicing without manual effort'],
        ['Recipe Management', 'Accurate ingredient BOM & wastage tracking'],
        ['Warehouse Control', 'Centralized transfers & mobile stock audits']
      ],
      foot: 'Explore every feature included in Mini, Lite, Starter, and Pro.'
    },
    resources: {
      items: [
        ['Blogs & Guides', 'Playbooks for modern retail & manufacturing'],
        ['Business Calculators', 'Margin, GST, and inventory turnover calculators'],
        ['Case Studies', 'Real customer wins and growth journeys'],
        ['The Product Hub', 'Latest releases, enhancements & vina AI updates'],
        ['V-Academy', 'Interactive training hub for store teams'],
        ['Webinars & Events', 'Expert sessions and industry expos']
      ],
      foot: 'Everything you need to grow smarter with Vasy.'
    },
    company: {
      items: [
        ['About Us', 'From VasyERP (2015) to an AI-powered ecosystem'],
        ['Our Customers', '17,000+ brands across India, UAE, SA & UK'],
        ['Become Our Partner', 'Grow with a platform trusted nationwide'],
        ['Careers', 'Join our product, engineering & support teams'],
        ['Contact Us', 'business@vasy.ai · +91 81403 64036']
      ],
      foot: 'Built in India, built for the world.'
    }
  };

  function closeMega() {
    megaDropdown?.classList.remove('is-open');
    megaDropdown?.setAttribute('aria-hidden', 'true');
    navTriggers.forEach((b) => {
      b.classList.remove('is-open');
      b.setAttribute('aria-expanded', 'false');
    });
  }

  navTriggers.forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      if (!hoverPill || !navWrap) return;
      const r = btn.getBoundingClientRect();
      const pr = navWrap.getBoundingClientRect();
      hoverPill.style.width = `${r.width}px`;
      hoverPill.style.transform = `translate(${r.left - pr.left}px, -50%)`;
      hoverPill.style.opacity = '1';
    });

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = btn.dataset.menu;
      const isSame = btn.classList.contains('is-open');
      closeMega();
      if (isSame || !MEGA_MENUS[key]) return;
      const data = MEGA_MENUS[key];
      megaDropdown.innerHTML = `
        <div class="mega-grid">
          ${data.items.map(([title, desc]) => `
            <a href="#solutions" class="mega-item" data-close-mega>
              <strong>${title}</strong>
              <span>${desc}</span>
            </a>
          `).join('')}
        </div>
        <div class="mega-footer">
          <p>${data.foot}</p>
          <button type="button" class="btn-primary btn-sm" data-open-demo>Book a demo →</button>
        </div>
      `;
      megaDropdown.classList.add('is-open');
      megaDropdown.setAttribute('aria-hidden', 'false');
      btn.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    });
  });

  navWrap?.addEventListener('mouseleave', () => {
    if (hoverPill) hoverPill.style.opacity = '0';
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-mega]')) closeMega();
    if (!e.target.closest('#navBar')) closeMega();
  });

  /* Mobile Drawer */
  const mobileMenuBtn = $('#mobileMenuBtn');
  const mobileDrawer = $('#mobileDrawer');
  mobileMenuBtn?.addEventListener('click', () => {
    const open = mobileDrawer.classList.toggle('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
  });
  $$('.mobile-link').forEach((a) =>
    a.addEventListener('click', () => {
      mobileDrawer?.classList.remove('is-open');
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    })
  );

  /* ---------- Hero App Showcase Switcher ---------- */
  const STAGES = ['dashboard', 'vina', 'pos', 'invoice'];
  let activeStage = 'dashboard';
  let autoTour = true;
  let tourTimer = null;

  function setStage(stage, pauseAuto = false) {
    if (!STAGES.includes(stage)) return;
    activeStage = stage;
    $$('.showcase-pill').forEach((p) => {
      const on = p.dataset.stage === stage;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-selected', String(on));
    });
    $$('.dash-nav-item[data-stage]').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.stage === stage);
    });
    $$('.app-stage').forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.stagePanel === stage);
    });
    if (pauseAuto && autoTour) toggleAutoTour(false);
  }

  function startTour() {
    clearInterval(tourTimer);
    tourTimer = setInterval(() => {
      if (!autoTour) return;
      const next = STAGES[(STAGES.indexOf(activeStage) + 1) % STAGES.length];
      setStage(next, false);
    }, 6000);
  }

  function toggleAutoTour(force) {
    autoTour = typeof force === 'boolean' ? force : !autoTour;
    const btn = $('#autoplayToggle');
    const lbl = $('#autoplayLabel');
    btn?.classList.toggle('is-paused', !autoTour);
    if (lbl) lbl.textContent = autoTour ? 'Auto tour' : 'Paused';
  }

  $('#autoplayToggle')?.addEventListener('click', () => toggleAutoTour());
  $$('.showcase-pill, .dash-nav-item[data-stage]').forEach((el) =>
    el.addEventListener('click', () => setStage(el.dataset.stage, true))
  );
  $$('[data-switch-stage]').forEach((el) =>
    el.addEventListener('click', () => setStage(el.dataset.switchStage, true))
  );
  startTour();

  /* Dashboard Bar Chart */
  const CHART_DATA = {
    monthly: {
      sub: 'Last 12 months',
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      values: [42, 54, 48, 63, 58, 72, 68, 79, 75, 86, 94, 88]
    },
    weekly: {
      sub: 'Last 7 days',
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      values: [64, 72, 68, 81, 90, 98, 84]
    }
  };

  function renderChart(mode = 'monthly') {
    const data = CHART_DATA[mode];
    const chart = $('#dashBarChart');
    const sub = $('#chartSubtitle');
    if (!chart) return;
    if (sub) sub.textContent = data.sub;
    chart.innerHTML = data.values
      .map((val, idx) => {
        const hi = idx >= data.values.length - 3 ? 'is-highlight' : '';
        return `
          <div class="bar-col ${hi}" title="${data.labels[idx]}: ${val}% target">
            <div class="bar-rect" style="height:${val}%"></div>
            <span>${data.labels[idx]}</span>
          </div>
        `;
      })
      .join('');
  }
  renderChart('monthly');

  $$('[data-chart-mode]').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('[data-chart-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderChart(btn.dataset.chartMode);
    })
  );

  /* BHI Refresh Score */
  const bhiScores = [
    { pct: 85, pts: 765, status: 'Healthy' },
    { pct: 89, pts: 801, status: 'Strong' },
    { pct: 92, pts: 828, status: 'Optimal' }
  ];
  let bhiIdx = 0;
  $('#bhiRefreshBtn')?.addEventListener('click', () => {
    bhiIdx = (bhiIdx + 1) % bhiScores.length;
    const s = bhiScores[bhiIdx];
    $('#bhiPercent').textContent = `${s.pct}%`;
    $('#bhiFraction').textContent = `${s.pts}/900`;
    $('#bhiStatus').textContent = s.status;
    const offset = 270 - (270 * s.pct) / 100;
    $('#bhiArc').setAttribute('stroke-dashoffset', String(offset));
    showToast(`BHI refreshed: ${s.pct}% (${s.status})`);
  });

  /* ---------- vina AI Interactive Chat ---------- */
  const vinaMessages = $('#vinaMessages');
  const VINA_REPLIES = {
    expense: 'Your total operating expense last month was <strong>₹3,42,800</strong> (down 4.2% vs prior month). Top categories: Procurement (62%), Payroll (21%), Rent & Utilities (12%).',
    slow: 'Found <strong>6 slow-moving SKUs</strong> with stock on hand and zero sales in 90 days (worth <strong>₹48,500</strong>). Top item: Linen Kurta XL (14 units). Recommend running a 15% bundle promo.',
    employee: 'You currently have <strong>28 active employees</strong> across 3 outlets: Koramangala (12), Indiranagar (9), and HSR Layout (7). 26 clocked in today.',
    default: 'Based on live POS, inventory, and accounting records, overall sales are tracking <strong>+12% month-over-month</strong> with healthy gross margins (28.4%).'
  };

  function appendVinaExchange(prompt) {
    if (!vinaMessages) return;
    const u = document.createElement('div');
    u.className = 'vina-bubble-user';
    u.textContent = prompt;
    vinaMessages.appendChild(u);

    const low = prompt.toLowerCase();
    let reply = VINA_REPLIES.default;
    let source = 'SOURCE · POS + ACCOUNTING · LIVE';
    if (low.includes('expense')) {
      reply = VINA_REPLIES.expense;
      source = 'SOURCE · ACCOUNTING LEDGER · LAST 30 DAYS';
    } else if (low.includes('slow') || low.includes('90')) {
      reply = VINA_REPLIES.slow;
      source = 'SOURCE · INVENTORY AGING · 3 OUTLETS';
    } else if (low.includes('employee') || low.includes('staff')) {
      reply = VINA_REPLIES.employee;
      source = 'SOURCE · HR & USERS · LIVE';
    }

    const ai = document.createElement('div');
    ai.className = 'vina-bubble-ai';
    ai.innerHTML = `
      <span class="vina-mini-mark">✻</span>
      <div class="vina-ai-card">
        <p>${reply}</p>
        <div class="vina-source">${source}</div>
      </div>
    `;
    vinaMessages.appendChild(ai);
    vinaMessages.scrollTop = vinaMessages.scrollHeight;
  }

  $('#vinaChatForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('#vinaChatInput');
    const val = inp.value.trim();
    if (!val) return;
    if (autoTour) toggleAutoTour(false);
    appendVinaExchange(val);
    inp.value = '';
  });

  $$('[data-vina-prompt]').forEach((chip) =>
    chip.addEventListener('click', () => {
      if (autoTour) toggleAutoTour(false);
      appendVinaExchange(chip.dataset.vinaPrompt);
    })
  );

  $('#vinaNewChatBtn')?.addEventListener('click', () => {
    if (!vinaMessages) return;
    vinaMessages.innerHTML = `
      <div class="vina-bubble-ai">
        <span class="vina-mini-mark">✻</span>
        <div class="vina-ai-card">
          <p>Fresh session started. Ask me about today’s sales, low-stock items, GST returns, or outlet performance in any language.</p>
          <div class="vina-source">SOURCE · VINA READY · CONNECTED</div>
        </div>
      </div>
    `;
  });

  $('#vinaCreatePoBtn')?.addEventListener('click', () => {
    showToast('Draft Purchase Order #PO-2026-418 created for 3 items');
  });

  /* ---------- Interactive Point of Sale ---------- */
  const POS_PRODUCTS = [
    { id: 'FNB01', code: 'FNB1245', name: 'Kaju Katli (500g)', cat: 'sweets', price: 800 },
    { id: 'FNB02', code: 'FNB1246', name: 'Motichoor Laddu (500g)', cat: 'sweets', price: 420 },
    { id: 'FNB03', code: 'FNB1247', name: 'Rasgulla (1kg)', cat: 'sweets', price: 360 },
    { id: 'FNB04', code: 'FNB1248', name: 'Gulab Jamun (1kg)', cat: 'sweets', price: 380 },
    { id: 'FNB05', code: 'FNB1260', name: 'Namkeen Mix (500g)', cat: 'snacks', price: 240 },
    { id: 'FNB06', code: 'FNB1262', name: 'Cupcake Box (6 pcs)', cat: 'bakery', price: 360 },
    { id: 'FNB07', code: 'FNB1275', name: 'Fresh Orange Juice (1L)', cat: 'beverages', price: 120 },
    { id: 'FNB08', code: 'FNB1250', name: 'Dry Fruit Barfi (500g)', cat: 'sweets', price: 1200 }
  ];

  let posCat = 'all';
  let posSearch = '';
  let posCoupon = null;
  const posCart = new Map([
    ['FNB01', 1],
    ['FNB02', 2]
  ]);

  function renderPosCatalog() {
    const grid = $('#posProductGrid');
    if (!grid) return;
    const filtered = POS_PRODUCTS.filter((p) => {
      const catOk = posCat === 'all' || p.cat === posCat;
      const qOk = !posSearch || p.name.toLowerCase().includes(posSearch) || p.code.toLowerCase().includes(posSearch);
      return catOk && qOk;
    });
    grid.innerHTML = filtered
      .map(
        (p) => `
      <button type="button" class="pos-prod-card" data-add-prod="${p.id}">
        <span class="pos-prod-badge">${p.code}</span>
        <strong>${p.name}</strong>
        <div class="pos-prod-bottom">
          <span>₹${p.price}</span>
          <span class="pos-add-dot">+</span>
        </div>
      </button>
    `
      )
      .join('');
  }

  function renderPosCart() {
    const tbody = $('#posCartBody');
    if (!tbody) return;
    let subtotal = 0;
    let idx = 1;
    const rows = [];
    posCart.forEach((qty, id) => {
      const prod = POS_PRODUCTS.find((p) => p.id === id);
      if (!prod || qty <= 0) return;
      const line = prod.price * qty;
      subtotal += line;
      rows.push(`
        <tr>
          <td>${idx++}</td>
          <td>${prod.name}</td>
          <td>
            <div class="qty-ctrl">
              <button type="button" data-qty-id="${id}" data-qty-delta="-1">−</button>
              <span>${qty}</span>
              <button type="button" data-qty-id="${id}" data-qty-delta="1">+</button>
            </div>
          </td>
          <td><strong>₹${line}</strong></td>
        </tr>
      `);
    });
    tbody.innerHTML = rows.length ? rows.join('') : '<tr><td colspan="4" style="text-align:center;color:#8a93a1;padding:18px">Click a product tile to add to bill</td></tr>';

    let discount = 0;
    if (posCoupon === 'FESTIVE10' && subtotal >= 1000) discount = Math.min(subtotal * 0.1, 250);
    if (posCoupon === 'SWEETS15' && subtotal >= 800) discount = Math.min(subtotal * 0.15, 200);
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * 0.05;
    const total = taxable + tax;

    $('#posSubtotal').textContent = formatINR(subtotal);
    $('#posDiscount').textContent = `- ${formatINR(discount)}`;
    $('#posTax').textContent = formatINR(tax);
    $('#posTotal').textContent = formatINR(total);
    return total;
  }

  renderPosCatalog();
  renderPosCart();

  $('#posProductGrid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-prod]');
    if (!btn) return;
    if (autoTour) toggleAutoTour(false);
    const id = btn.dataset.addProd;
    posCart.set(id, (posCart.get(id) || 0) + 1);
    renderPosCart();
  });

  $('#posCartBody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qty-id]');
    if (!btn) return;
    const id = btn.dataset.qtyId;
    const next = (posCart.get(id) || 0) + Number(btn.dataset.qtyDelta);
    if (next <= 0) posCart.delete(id);
    else posCart.set(id, next);
    renderPosCart();
  });

  $$('#posCatPills button').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('#posCatPills button').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      posCat = btn.dataset.posCat;
      renderPosCatalog();
    })
  );

  $('#posSearchInput')?.addEventListener('input', (e) => {
    posSearch = e.target.value.trim().toLowerCase();
    renderPosCatalog();
  });

  $$('[data-pos-mode]').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('[data-pos-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
    })
  );

  $('#posApplyCouponBtn')?.addEventListener('click', () => {
    const code = ($('#posCouponInput').value || '').trim().toUpperCase();
    const status = $('#posCouponStatus');
    if (code === 'FESTIVE10' || code === 'SWEETS15') {
      posCoupon = code;
      status.style.color = '#1e8e5a';
      status.textContent = `Coupon ${code} applied!`;
    } else {
      posCoupon = null;
      status.style.color = '#e5484d';
      status.textContent = 'Try FESTIVE10 or SWEETS15';
    }
    renderPosCart();
  });

  $$('[data-pay-method]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const total = renderPosCart();
      if (!total) return showToast('Add at least one item to checkout');
      if (autoTour) toggleAutoTour(false);
      const method = btn.dataset.payMethod;
      const modal = $('#posPayModal');
      const spin = $('#paySpinner');
      const title = $('#payModalTitle');
      const amt = $('#payModalAmount');
      const viewBtn = $('#payViewInvoiceBtn');
      spin.className = 'pay-spinner';
      spin.textContent = '';
      title.textContent = `Processing ${method} payment…`;
      amt.textContent = formatINR(total);
      viewBtn.style.display = 'none';
      modal.classList.add('is-open');

      setTimeout(() => {
        spin.className = 'pay-spinner is-done';
        spin.textContent = '✓';
        title.textContent = `${method} payment received!`;
        viewBtn.style.display = 'inline-flex';
        $('#invMetaAmount').textContent = `Amount Paid: ${formatINR(total)} · ${method}`;
      }, 950);
    })
  );

  $('#payViewInvoiceBtn')?.addEventListener('click', () => {
    $('#posPayModal').classList.remove('is-open');
    setStage('invoice', true);
  });

  $$('#invStars button').forEach((btn) =>
    btn.addEventListener('click', () => {
      const rating = Number(btn.dataset.star);
      $$('#invStars button').forEach((s) => s.classList.toggle('is-on', Number(s.dataset.star) <= rating));
      showToast(`Thanks for rating ${rating}/5!`);
    })
  );

  /* ---------- Innovative Solutions Tabs ---------- */
  const SOLUTIONS = {
    pos: {
      idx: '01 / 07',
      badge: 'Smart POS',
      title: 'Lightning-Fast Billing That Keeps You Moving',
      desc: 'Barcode, touch-grid, and weight-scale billing engineered for peak-hour queues—with seamless hybrid online/offline resilience.',
      bullets: ['Multi-mode payments: UPI, Card, Cash & Split', 'Instant WhatsApp & SMS digital invoices', 'Hold bills, exchanges, returns & credit notes'],
      mockPill: 'COUNTER 01',
      mockLabel: 'Daily Counter Sales',
      mockMetric: '₹84,200',
      rows: [['UPI Settlements', '₹52,400'], ['Card & Wallet', '₹21,300'], ['Cash in Drawer', '₹10,500']]
    },
    erp: {
      idx: '02 / 07',
      badge: 'Connected ERP',
      title: 'One Unified Backbone for Every Department',
      desc: 'Connect procurement, production, warehousing, multi-store retail, and finance on one real-time ledger with zero double entry.',
      bullets: ['Centralized head-office & outlet governance', 'Automated purchase orders & GRN workflows', 'Role-based approvals & full audit trail'],
      mockPill: 'HEAD OFFICE',
      mockLabel: 'Active Connected Outlets',
      mockMetric: '42 Stores',
      rows: [['Pending POs', '6 Open'], ['Stock Transfers', '14 In Transit'], ['Sync Latency', 'Real-time']]
    },
    accounting: {
      idx: '03 / 07',
      badge: 'GST Accounting',
      title: 'Clear Finances That Drive Confident Decisions',
      desc: 'Stay 100% GST-compliant with automated E-Invoicing, E-Way bills, bank reconciliation, and 100+ real-time MIS financial reports.',
      bullets: ['Automated GSTR-1 & GSTR-3B summaries', 'Live P&L, balance sheet & trial balance', 'Bank & cash entries with expense tracking'],
      mockPill: 'FINANCE SUITE',
      mockLabel: 'Net Profit Margin',
      mockMetric: '22.8%',
      rows: [['GST Ready Invoices', '1,248'], ['E-Way Bills Generated', '89'], ['Reconciled Entries', '99.4%']]
    },
    inventory: {
      idx: '04 / 07',
      badge: 'Real-Time Inventory',
      title: 'Handle Complex SKUs Without Complex Operations',
      desc: 'Track variants, batch numbers, expiry dates, and multi-warehouse stock levels with automatic low-stock reorder alerts.',
      bullets: ['Custom barcode & price label printing', 'Mobile app stock audits & Excel bulk import', 'Batch, lot & expiry control for FMCG/food'],
      mockPill: 'WAREHOUSE LIVE',
      mockLabel: 'Total Inventory Value',
      mockMetric: '₹8,72,300',
      rows: [['Low Stock Alerts', '3 Critical'], ['Expiring in 7 Days', '12 Batches'], ['Active SKUs', '4,820']]
    },
    crm: {
      idx: '05 / 07',
      badge: 'CRM & Loyalty',
      title: 'Turn First-Time Walk-Ins Into Repeat Loyalists',
      desc: 'Capture customer profiles at checkout, award loyalty points, issue smart coupons, and send automated WhatsApp promotions.',
      bullets: ['Tiered memberships & point redemption', 'Automated birthday & festive campaigns', 'Post-purchase feedback & rating capture'],
      mockPill: 'RETENTION',
      mockLabel: 'Repeat Customer Share',
      mockMetric: '64%',
      rows: [['Loyalty Members', '18,450'], ['Coupon Conversions', '29.2%'], ['WhatsApp Read Rate', '84%']]
    },
    omnichannel: {
      idx: '06 / 07',
      badge: 'Omnichannel',
      title: 'Sell In-Store, Online & Marketplaces From One Place',
      desc: 'Sync inventory, pricing, orders, and customer records across retail counters, Shopify, WooCommerce, and self-checkout.',
      bullets: ['Two-way stock & order sync with e-commerce', 'Click-and-collect & delivery routing', 'Unified customer order history everywhere'],
      mockPill: 'OMNICHANNEL',
      mockLabel: 'Online Order Share',
      mockMetric: '31.5%',
      rows: [['Shopify Sync', 'Active'], ['WooCommerce', 'Active'], ['Self-Checkout Kiosks', '4 Live']]
    },
    smartretail: {
      idx: '07 / 07',
      badge: 'Smart Retail AI',
      title: 'AI-Driven Intelligence Powered by vina',
      desc: 'Move beyond static dashboards. Ask vina what sold best, what to restock first, and where margins are leaking in real time.',
      bullets: ['Plain-language Q&A in English & Hindi', 'Every recommendation cites live records', 'One-click purchase order & alert workflows'],
      mockPill: 'VINA AI',
      mockLabel: 'Business Health Index',
      mockMetric: '85 / 100',
      rows: [['Top Outlet Today', 'Koramangala'], ['Restock Suggested', '3 SKUs'], ['Data Freshness', 'Live']]
    }
  };

  function renderSolution(key) {
    const s = SOLUTIONS[key];
    const stage = $('#solutionStage');
    if (!s || !stage) return;
    stage.innerHTML = `
      <div>
        <div class="sol-counter">${s.idx}</div>
        <span class="sol-badge">${s.badge}</span>
        <h3>${s.title}</h3>
        <p class="sol-desc">${s.desc}</p>
        <ul class="sol-bullets">
          ${s.bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
        <button type="button" class="link-arrow" data-open-demo>View more &amp; schedule demo ↗</button>
      </div>
      <div class="sol-mock-card">
        <div class="mock-top-row">
          <span class="mock-pill">${s.mockPill}</span>
          <span class="mock-live">● Live</span>
        </div>
        <div class="mock-hero-metric">
          <span>${s.mockLabel}</span>
          <strong>${s.mockMetric}</strong>
        </div>
        <div class="mock-mini-list">
          ${s.rows.map(([k, v]) => `<div class="mock-mini-item"><span>${k}</span><strong>${v}</strong></div>`).join('')}
        </div>
      </div>
    `;
  }
  renderSolution('pos');

  $$('#solutionsTabs .pill-tab').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('#solutionsTabs .pill-tab').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderSolution(btn.dataset.sol);
    })
  );

  /* ---------- Sector Solutions ---------- */
  const SECTORS = {
    retail: [
      {
        title: 'Apparel & Footwear',
        cta: 'Explore Retail Solutions',
        cards: [
          ['Bridal Store', 'Manage designs, variants & custom orders with total control.'],
          ['Boutique Store', 'Style-led retail with smart inventory and loyal customers.'],
          ['Readymade Garment', 'High-volume apparel sales with size-wise accuracy.'],
          ['Footwear Store', 'Track size, color, and variants without stock confusion.']
        ]
      },
      {
        title: 'Food & Confectionery',
        cta: 'Explore Confecto ERP',
        cards: [
          ['Sweet Shop', 'Manage batches, shelf expiry & GST compliance cleanly.'],
          ['Bakery Shop', 'Batch-wise production & fast billing for fresh daily sales.'],
          ['Dry Fruit Shop', 'Weigh fast with integrated scale billing & instant labels.'],
          ['Ice Cream Shop', 'Handle peak-hour rush with smooth counter checkout.']
        ]
      },
      {
        title: 'Supermarket & Groceries',
        cta: 'Explore Grocery Solutions',
        cards: [
          ['Supermarket', 'High-volume billing with centralized multi-outlet control.'],
          ['Grocery Store', 'Real-time inventory with rapid barcode checkout.'],
          ['Kirana Store', 'Simple billing backed by smart stock & reorder alerts.'],
          ['Fruits & Vegetables', 'Fast weight-scale billing with daily wastage tracking.']
        ]
      },
      {
        title: 'Lifestyle & Specialized',
        cta: 'Explore Specialized Retail',
        cards: [
          ['Cosmetic Store', 'Batch & expiry control with loyalty-driven repeat buys.'],
          ['Imitation Jewellery', 'Track designs, pricing & fast-selling collections.'],
          ['Book & Stationery', 'Control thousands of SKUs with speed and precision.'],
          ['Sports & Pet Shop', 'Variants, expiry tracking & festive demand planning.']
        ]
      }
    ],
    manufacturing: [
      {
        title: 'Production & Process',
        cta: 'Explore Manufacturing Solutions',
        cards: [
          ['FMCG Manufacturing', 'High-volume production with distribution control.'],
          ['Food & Beverages', 'Recipe BOM, batch tracking & compliance workflows.'],
          ['Garment & Apparel', 'Variant sizing, production planning & costing.'],
          ['Footwear & Textile', 'Track raw materials to finished goods seamlessly.']
        ]
      },
      {
        title: 'Industrial & Distribution',
        cta: 'Explore Industrial ERP',
        cards: [
          ['Steel & Metal', 'End-to-end production, inventory & dispatch control.'],
          ['Optical Labs', 'Track SKUs, prescriptions & batch stock accurately.'],
          ['Central Kitchens', 'Standardize recipes & indent transfers to outlets.'],
          ['Wholesale Supply', 'B2B invoicing, e-way bills & dealer credit limits.']
        ]
      }
    ]
  };

  let curSector = 'retail';
  let curSectorIdx = 0;

  function renderSector() {
    const list = SECTORS[curSector];
    const item = list[curSectorIdx];
    $('#sectorCounter').textContent = `${String(curSectorIdx + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
    $('#sectorHeading').textContent = item.title;
    $('#sectorCtaTitle').textContent = item.cta;
    $('#sectorCardsGrid').innerHTML = item.cards
      .map(([t, d]) => `<div class="seg-card"><strong>${t}</strong><p>${d}</p></div>`)
      .join('');
  }
  renderSector();

  $$('.sector-switch').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('.sector-switch').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      curSector = btn.dataset.sector;
      curSectorIdx = 0;
      renderSector();
    })
  );
  $('#sectorPrev')?.addEventListener('click', () => {
    const len = SECTORS[curSector].length;
    curSectorIdx = (curSectorIdx - 1 + len) % len;
    renderSector();
  });
  $('#sectorNext')?.addEventListener('click', () => {
    const len = SECTORS[curSector].length;
    curSectorIdx = (curSectorIdx + 1) % len;
    renderSector();
  });

  /* ---------- ERP Comparison ---------- */
  const ERP_DATA = {
    manufacturing: {
      spokes: ['Production', 'Materials', 'Quality', 'Warehouse', 'Finance', 'Dispatch'],
      stats: [['200+', 'Dedicated engineers'], ['500+', 'Customisations delivered']],
      modules: [
        'Bill of Materials', 'Recipe Costing', 'Material Planning', 'Job Work Management',
        'Batch & Lot Tracking', 'Quality Inspection', 'Work Orders', 'Wastage Control',
        'Procurement & GRN', 'Multi-Warehouse', 'Dispatch & E-Way', 'Cost Accounting',
        'Barcode & Labels', 'Supplier Portal', 'MIS Analytics', 'GST Compliance'
      ],
      industries: ['FMCG', 'Food & Beverages', 'Sweets & Bakery', 'Footwear', 'Garment & Apparel', 'Optical', 'Steel', 'Textile']
    },
    retail: {
      spokes: ['POS Billing', 'Inventory', 'CRM', 'Omnichannel', 'Accounting', 'Analytics'],
      stats: [['17,000+', 'Retail brands live'], ['100+', 'Built-in MIS reports']],
      modules: [
        'Fast Barcode POS', 'Hybrid Offline Mode', 'Variant Matrix', 'Stock Transfers',
        'Mobile Stock Audit', 'Loyalty & Points', 'WhatsApp Campaigns', 'Coupon Engine',
        'GST & E-Invoicing', 'Bank Reconciliation', 'Shopify & Woo Sync', 'Self-Checkout',
        'Multi-Outlet HQ', 'Franchise Controls', 'Weight Scale Sync', 'vina AI Insights'
      ],
      industries: ['Apparel', 'Supermarkets', 'Kirana', 'Cosmetics', 'Bakeries', 'Sweet Shops', 'Bookstores', 'Departmental']
    }
  };

  function renderErp(key) {
    const d = ERP_DATA[key];
    const card = $('#erpDetailCard');
    if (!d || !card) return;
    card.innerHTML = `
      <div class="erp-hub-row">
        <div class="erp-spoke-wrap">
          <div class="erp-hub-dot">V.</div>
          ${d.spokes.map((s) => `<span class="spoke-pill">${s}</span>`).join('')}
        </div>
        <div class="erp-stats-pair">
          ${d.stats.map(([n, l]) => `<div class="erp-stat-box"><strong>${n}</strong><span>${l}</span></div>`).join('')}
        </div>
      </div>
      <div class="erp-modules-grid">
        ${d.modules.map((m) => `<div class="erp-mod-item">${m}</div>`).join('')}
      </div>
      <div class="erp-ind-label">INDUSTRIES WE SERVE</div>
      <div class="erp-ind-pills">
        ${d.industries.map((i) => `<span>${i}</span>`).join('')}
      </div>
    `;
  }
  renderErp('manufacturing');

  $$('.erp-selector').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('.erp-selector').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderErp(btn.dataset.erp);
    })
  );

  /* ---------- Smart-Store Features ---------- */
  const SMART_FEATURES = [
    { key: 'pos', title: 'Image Based POS', desc: 'Speed up billing with visual touch tiles, smart barcode lookup, weight-scale sync, and zero-lag offline mode built for peak-hour counters.' },
    { key: 'inventory', title: 'Automated Stock Control', desc: 'Track variants, batch expiry, and multi-warehouse transfers in real time with smart reorder alerts before you run out.' },
    { key: 'crm', title: 'Loyalty & WhatsApp CRM', desc: 'Send digital PDF invoices, award points automatically, and run targeted WhatsApp retention offers right after checkout.' },
    { key: 'ecommerce', title: 'Omnichannel Sync', desc: 'Keep Shopify, WooCommerce, and physical shelves aligned on stock counts, pricing, and promotions from one central console.' },
    { key: 'mpos', title: 'Mobile POS (MPOS)', desc: 'Bust long queues, scan items from the floor, check live prices, and close sales anywhere inside your store on mobile or tablet.' }
  ];
  let sfIdx = 0;

  function renderSf() {
    const f = SMART_FEATURES[sfIdx];
    $('#sfCounter').textContent = `${String(sfIdx + 1).padStart(2, '0')} / 0${SMART_FEATURES.length}`;
    $('#sfTitle').textContent = f.title;
    $('#sfDesc').textContent = f.desc;
    $$('#smartFeatureTabs .big-tab').forEach((t, i) => t.classList.toggle('is-active', i === sfIdx));
  }
  $$('#smartFeatureTabs .big-tab').forEach((t, i) =>
    t.addEventListener('click', () => {
      sfIdx = i;
      renderSf();
    })
  );
  $('#sfPrev')?.addEventListener('click', () => {
    sfIdx = (sfIdx - 1 + SMART_FEATURES.length) % SMART_FEATURES.length;
    renderSf();
  });
  $('#sfNext')?.addEventListener('click', () => {
    sfIdx = (sfIdx + 1) % SMART_FEATURES.length;
    renderSf();
  });

  /* ---------- Meet vina Banner CTAs ---------- */
  $('#exploreVinaBtn')?.addEventListener('click', () => {
    setStage('vina', true);
    $('#heroDeviceStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('#watchVinaBtn')?.addEventListener('click', () => {
    showToast('Interactive vina AI demo is live in the preview above!');
    setStage('vina', true);
    $('#heroDeviceStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* ---------- Integration Partners Hub ---------- */
  const INTEGRATIONS = [
    { name: 'Payments', count: '06', partners: ['Razorpay', 'Paytm', 'Pine Labs', 'Instamojo', 'Square', 'PhonePe'] },
    { name: 'Banking', count: '01', partners: ['ICICI Bank', 'HDFC Connect', 'Axis API'] },
    { name: 'E-commerce', count: '03', partners: ['Shopify', 'WooCommerce', 'Amazon', 'Flipkart'] },
    { name: 'ERP', count: '02', partners: ['Tally Sync', 'SAP Bridge', 'Zoho Books'] },
    { name: 'Aggregators', count: '02', partners: ['Swiggy', 'Zomato', 'ONDC'] },
    { name: 'Logistics', count: '01', partners: ['Shiprocket', 'eShipz', 'Delhivery'] },
    { name: 'Messaging', count: '03', partners: ['Interakt', 'MSG91', 'Twilio', 'WhatsApp'] },
    { name: 'Compliance', count: '02', partners: ['GSTN GSP', 'NIC E-Invoice', 'E-Way Bill'] }
  ];

  const intCatWrap = $('#intCategories');
  const intNodes = $('#intNodes');
  const intLines = $('#intLinesSvg');
  let activeIntIdx = 0;

  function renderIntegrations() {
    if (!intCatWrap || !intNodes || !intLines) return;
    intCatWrap.innerHTML = INTEGRATIONS.map(
      (c, i) => `
      <button type="button" class="int-cat-btn ${i === activeIntIdx ? 'is-active' : ''}" data-int-idx="${i}">
        <span>${c.name}</span>
        <span class="int-count">${c.count}</span>
      </button>
    `
    ).join('');

    const partners = INTEGRATIONS[activeIntIdx].partners;
    const cx = 300;
    const cy = 210;
    const rx = 205;
    const ry = 138;
    const nodeHtml = [];
    const lineHtml = [];

    partners.forEach((p, i) => {
      const angle = (Math.PI * 2 * i) / partners.length - Math.PI / 2;
      const x = cx + Math.cos(angle) * rx;
      const y = cy + Math.sin(angle) * ry;
      lineHtml.push(`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#22A7E0" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="5 5" />`);
      lineHtml.push(`<circle cx="${x}" cy="${y}" r="4" fill="#22A7E0" />`);
      nodeHtml.push(`<div class="int-node is-active" style="left:${(x / 600) * 100}%; top:${(y / 420) * 100}%">${p}</div>`);
    });

    intLines.innerHTML = lineHtml.join('');
    intNodes.innerHTML = nodeHtml.join('');
  }
  renderIntegrations();

  intCatWrap?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-int-idx]');
    if (!btn) return;
    activeIntIdx = Number(btn.dataset.intIdx);
    renderIntegrations();
  });

  /* ---------- Animated 17,000+ Counter ---------- */
  const counterEl = $('#customerCounter');
  if (counterEl && 'IntersectionObserver' in window) {
    let counted = false;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !counted) {
          counted = true;
          const target = 17000;
          const start = performance.now();
          const dur = 1200;
          const tick = (now) => {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            counterEl.textContent = `${Math.round(target * eased).toLocaleString('en-IN')}+`;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(counterEl);
  }

  /* ---------- Customer Success Stories ---------- */
  const STORIES = [
    {
      quote: '“Vasy transformed how we manage billing, batch freshness, and multi-outlet inventory. Our teams close daily accounts in minutes instead of hours.”',
      author: 'Suraj Jaswani',
      company: 'Bellastoria, Vadodara'
    },
    {
      quote: '“With vina AI, I don’t wait for end-of-day Excel sheets anymore. I simply ask which outlet led sales and what needs restocking before noon.”',
      author: 'Rohan Patel',
      company: 'Prashant Corner, Mumbai'
    },
    {
      quote: '“Switching 14 apparel outlets to Vasy cut checkout time nearly in half and eliminated size-wise stock mismatches across our stores.”',
      author: 'Meera Nair',
      company: 'StyleLoom Retail, Bengaluru'
    },
    {
      quote: '“Recipe costing and expiry tracking inside Confecto saved us significant raw material leakage within the very first quarter.”',
      author: 'Karan Shah',
      company: 'Atul Bakery Network, Surat'
    }
  ];
  let storyIdx = 0;

  function renderStory() {
    const s = STORIES[storyIdx];
    const num = String(storyIdx + 1).padStart(2, '0');
    $('#storyQuote').textContent = s.quote;
    $('#storyAuthor').textContent = s.author;
    $('#storyCompany').textContent = s.company;
    $('#storyCounter').textContent = `${num} / 0${STORIES.length}`;
    $('#storyVideoBadge').textContent = `STORY ${num} / 0${STORIES.length} · ${s.company.split(',')[0]}`;
  }
  $('#storyPrev')?.addEventListener('click', () => {
    storyIdx = (storyIdx - 1 + STORIES.length) % STORIES.length;
    renderStory();
  });
  $('#storyNext')?.addEventListener('click', () => {
    storyIdx = (storyIdx + 1) % STORIES.length;
    renderStory();
  });
  $('#storyVideoCard')?.addEventListener('click', () => {
    showToast(`Playing customer story: ${STORIES[storyIdx].author}`);
  });

  /* ---------- Resources Carousel ---------- */
  const RESOURCES = [
    ['01', 'Business Calculators', 'Free GST, retail margin, break-even & inventory turnover tools.'],
    ['02', 'Case Studies', 'See how growing Indian brands scaled operations with Vasy.'],
    ['03', 'Event & Expo', 'Meet our product team at leading retail and manufacturing expos.'],
    ['04', 'Glossary', 'Clear explanations of ERP, POS, BOM, GST & supply chain terms.'],
    ['05', 'Press Releases', 'Company announcements, partnerships, and product milestones.'],
    ['06', 'Success Stories', 'Video interviews with founders running stores on Vasy.'],
    ['07', 'The Product Hub', 'Release notes, feature drops, and vina AI enhancements.'],
    ['08', 'The Retail Guru', 'Actionable guides for checkout speed, merchandising & growth.'],
    ['09', 'V-Academy', 'Onboarding courses and SOP tutorials for retail teams.'],
    ['10', 'Webinars', 'Live Q&A sessions with retail and compliance specialists.']
  ];
  const resTrack = $('#resourcesTrack');
  if (resTrack) {
    resTrack.innerHTML = RESOURCES.map(
      ([idx, title, desc]) => `
      <article class="res-card">
        <span class="res-idx">${idx} / 10</span>
        <h3>${title}</h3>
        <p>${desc}</p>
        <button type="button" class="res-explore" data-toast="Opening ${title}">Explore ↗</button>
      </article>
    `
    ).join('');
  }
  let resPos = 1;
  $('#resPrev')?.addEventListener('click', () => {
    resTrack?.scrollBy({ left: -300, behavior: 'smooth' });
    resPos = Math.max(1, resPos - 1);
    $('#resCounter').textContent = `${String(resPos).padStart(2, '0')} / 10`;
  });
  $('#resNext')?.addEventListener('click', () => {
    resTrack?.scrollBy({ left: 300, behavior: 'smooth' });
    resPos = Math.min(10, resPos + 1);
    $('#resCounter').textContent = `${String(resPos).padStart(2, '0')} / 10`;
  });

  /* ---------- FAQ Accordion ---------- */
  const FAQS = [
    ['What is Vasy and how is it different from VasyERP?', 'VasyERP has evolved into Vasy—an AI-driven business ecosystem uniting POS, ERP, inventory, accounting, CRM, manufacturing, and vina AI on one connected platform.'],
    ['What is vina AI?', 'vina (Vasy Intelligence Network Agent) is your built-in AI business assistant. It reads live POS, stock, and finance records to answer questions and trigger workflows in English, Hindi, and regional languages.'],
    ['Does Vasy POS work offline?', 'Yes. Vasy Hybrid POS continues billing seamlessly without internet and automatically syncs all invoices and stock changes once connectivity returns.'],
    ['Is Vasy compliant with Indian GST, E-Invoicing, and E-Way bills?', 'Yes. Native GST billing, E-Invoicing, E-Way bills, credit notes, and GSTR-ready reporting are built directly into the accounting suite.'],
    ['Can I migrate my data from Tally or my existing POS?', 'Yes. Masters including products, customers, suppliers, and opening balances are migrated during implementation with guided mapping.'],
    ['Which industries does Vasy support?', 'Retail stores, supermarkets, kirana stores, apparel & footwear, bakeries, sweet shops (via Confecto), cosmetics, wholesale distributors, and FMCG/food manufacturers.'],
    ['How many outlets and users can I add?', 'You can start with 1 admin/outlet on Mini or Lite and expand effortlessly to multi-store chains and franchise networks across India and abroad.'],
    ['Do you support Shopify and WooCommerce?', 'Yes. Two-way inventory, pricing, and order sync connectors are available for Shopify, WooCommerce, and major marketplaces.'],
    ['What payment modes are supported at POS?', 'Cash, credit/debit cards, dynamic UPI QR, digital wallets, loyalty points, store credit, and split payments.'],
    ['Is there a mobile app for business owners?', 'Yes. The Vasy Smart Business App is available on Android and iOS for live dashboards, mobile stock audits, and on-the-go billing.'],
    ['How secure is my business data?', 'Vasy is hosted on encrypted cloud infrastructure with ISO 27001:2013, SOC 2 Type II, VAPT, GDPR, and HIPAA compliance standards.'],
    ['What support is included?', '365-day live chat, email, phone, and guided onboarding support plus V-Academy self-serve documentation.'],
    ['How much does Vasy cost?', 'Annual plans start at ₹5,999/year (Mini), ₹12,999/year (Lite), ₹23,999/year (Starter), ₹29,999/year (Pro), ₹32,999/year (E-Lite), and ₹39,999/year (Hybrid).']
  ];

  const faqList = $('#faqList');
  if (faqList) {
    faqList.innerHTML = FAQS.map(
      ([q, a], i) => `
      <div class="faq-item ${i === 0 ? 'is-open' : ''}">
        <button type="button" class="faq-q" aria-expanded="${i === 0}">
          <span class="faq-num">${String(i + 1).padStart(2, '0')}</span>
          <span>${q}</span>
          <span class="faq-plus">${i === 0 ? '−' : '+'}</span>
        </button>
        <div class="faq-a" style="${i === 0 ? 'max-height:220px' : ''}">
          <div class="faq-a-inner">${a}</div>
        </div>
      </div>
    `
    ).join('');

    faqList.addEventListener('click', (e) => {
      const btn = e.target.closest('.faq-q');
      if (!btn) return;
      const item = btn.parentElement;
      const isOpen = item.classList.contains('is-open');
      $$('.faq-item', faqList).forEach((el) => {
        el.classList.remove('is-open');
        $('.faq-a', el).style.maxHeight = '0px';
        $('.faq-plus', el).textContent = '+';
        $('.faq-q', el).setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        const ans = $('.faq-a', item);
        ans.style.maxHeight = `${ans.scrollHeight}px`;
        $('.faq-plus', item).textContent = '−';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  }

  /* ---------- TOC Scroll Spy ---------- */
  const tocLinks = $$('.toc-link');
  const ddBlocks = $$('.dd-block');
  if (tocLinks.length && ddBlocks.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            tocLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${id}`));
          }
        });
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );
    ddBlocks.forEach((b) => spy.observe(b));
  }

  /* ---------- Inline Demo Calendar Widget ---------- */
  let selDay = 'Tue 13';
  let selSlot = '11:30 AM';
  $$('#calDays button').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('#calDays button').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      selDay = btn.dataset.day;
    })
  );
  $$('#calSlots button').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('#calSlots button').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      selSlot = btn.dataset.slot;
    })
  );
  $('#calConfirmBtn')?.addEventListener('click', () => {
    $('#calConfirmedMsg').textContent = `✓ Reserved for ${selDay} at ${selSlot}. We'll send the invite shortly!`;
    showToast(`Demo reserved for ${selDay} · ${selSlot}`);
  });

  /* ---------- Modals (Demo & Pricing) ---------- */
  const demoModal = $('#demoModal');
  const pricingModal = $('#pricingModal');

  function openModal(el) {
    closeMega();
    el?.classList.add('is-open');
    el?.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeAllModals() {
    [demoModal, pricingModal].forEach((m) => {
      m?.classList.remove('is-open');
      m?.setAttribute('aria-hidden', 'true');
    });
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-demo]')) {
      $('#demoForm').style.display = 'grid';
      $('#demoSuccess').style.display = 'none';
      openModal(demoModal);
    }
    if (e.target.closest('[data-open-confecto]')) {
      e.preventDefault();
      showToast('Confecto: Smart ERP for sweets, namkeen & bakeries');
    }
    if (e.target.closest('[data-close-modal]') || e.target.classList.contains('modal-backdrop')) {
      closeAllModals();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      closeMega();
    }
  });

  $('#btnConfecto')?.addEventListener('click', () => {
    showToast('Confecto: Smart ERP for sweets, namkeen & bakery businesses');
  });

  $('#demoForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#demoName').value.trim();
    const ind = $('#demoIndustry').value;
    $('#demoForm').style.display = 'none';
    $('#demoSuccessText').textContent = `Thanks ${name}! Our ${ind} specialist will reach out within 30 minutes.`;
    $('#demoSuccess').style.display = 'block';
  });

  /* Pricing Modal Data */
  const PLANS = [
    { name: 'Mini', annual: '₹5,999', onetime: '₹14,999', meta: '1 Admin (HO) · 0 users', desc: 'Core retail billing, inventory, and banking to get started.' },
    { name: 'Lite', annual: '₹12,999', onetime: '₹32,999', meta: '1 Admin (HO) · 0 users', desc: 'Adds CRM, loyalty, payment gateways, GST filing, and API.' },
    { name: 'Starter', annual: '₹23,999', onetime: '₹59,999', meta: '1 Admin (HO) · 2 users', desc: 'Full platform with manufacturing, online commerce & self-checkout.', badge: 'Best seller' },
    { name: 'Pro', annual: '₹29,999', onetime: '₹74,999', meta: '1 Admin + 1 Outlet · 8 users', desc: 'Full platform with premium multi-outlet reporting for growing chains.', badge: 'Most chosen' },
    { name: 'E-Lite', annual: '₹32,999', onetime: '₹82,999', meta: '1 Admin (HO) · 19 users', desc: 'Full platform sized for established, higher-volume operations.' },
    { name: 'Hybrid', annual: '₹39,999', onetime: '₹99,999', meta: '1 Admin (HO) · 19 users', desc: 'Full platform for high-volume billing across online & offline stores.' }
  ];
  let billingMode = 'annual';

  function renderPricing() {
    const grid = $('#pricingGrid');
    if (!grid) return;
    grid.innerHTML = PLANS.map(
      (p) => `
      <div class="price-card ${p.badge ? 'is-featured' : ''}">
        ${p.badge ? `<span class="price-badge">${p.badge}</span>` : ''}
        <h4>${p.name}</h4>
        <div class="price-amount">${billingMode === 'annual' ? p.annual : p.onetime}<small style="font-size:13px;font-weight:500;color:#8a93a1">${billingMode === 'annual' ? '/yr' : ' once'}</small></div>
        <span class="price-meta">${p.meta}</span>
        <p>${p.desc}</p>
        <button type="button" class="btn-primary btn-sm btn-full" data-open-demo>Select ${p.name}</button>
      </div>
    `
    ).join('');
  }
  renderPricing();

  ['#openPricingBtn', '#btnPricingInline', '#footerPricingBtn', '#mobilePricingBtn'].forEach((id) => {
    $(id)?.addEventListener('click', () => {
      mobileDrawer?.classList.remove('is-open');
      openModal(pricingModal);
    });
  });

  $$('[data-billing]').forEach((btn) =>
    btn.addEventListener('click', () => {
      $$('[data-billing]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      billingMode = btn.dataset.billing;
      renderPricing();
    })
  );
})();
