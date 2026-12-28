/* ============================================================
   VASY ERP — PERSISTENT DATA STORE & COMPUTATIONS
   localStorage key: vasy_erp_state_v1
   ============================================================ */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'vasy_erp_state_v1';

  const SEED_STATE = () => ({
    activeOutletId: 'all',
    company: {
      name: 'VasyERP Solutions Pvt. Ltd.',
      gstin: '24AABCV1234F1Z5',
      address: 'Koramangala 4th Block, Bengaluru, KA 560034',
      phone: '+91 81403 64036',
      email: 'business@vasy.ai'
    },
    outlets: [
      { id: 'OUT-1', name: 'Koramangala Flagship', city: 'Bengaluru', type: 'Retail Store', manager: 'Ananya Rao', status: 'Active' },
      { id: 'OUT-2', name: 'Indiranagar Store', city: 'Bengaluru', type: 'Retail Store', manager: 'Vikram Menon', status: 'Active' },
      { id: 'OUT-3', name: 'HSR Layout Outlet', city: 'Bengaluru', type: 'Retail Store', manager: 'Sneha Kulkarni', status: 'Active' },
      { id: 'OUT-4', name: 'Peenya Central Kitchen', city: 'Bengaluru', type: 'Warehouse & BOM', manager: 'Rajesh Verma', status: 'Active' }
    ],
    users: [
      { id: 'USR-1', name: 'Aarav Mehta', email: 'aarav@vasy.ai', role: 'Admin', outletId: 'OUT-1', status: 'Active' },
      { id: 'USR-2', name: 'Ananya Rao', email: 'ananya@vasy.ai', role: 'Store Manager', outletId: 'OUT-1', status: 'Active' },
      { id: 'USR-3', name: 'Vikram Menon', email: 'vikram@vasy.ai', role: 'Store Manager', outletId: 'OUT-2', status: 'Active' },
      { id: 'USR-4', name: 'Sneha Kulkarni', email: 'sneha@vasy.ai', role: 'Cashier', outletId: 'OUT-3', status: 'Active' },
      { id: 'USR-5', name: 'Rajesh Verma', email: 'rajesh@vasy.ai', role: 'Production Head', outletId: 'OUT-4', status: 'Active' },
      { id: 'USR-6', name: 'Priya Sharma', email: 'priya@vasy.ai', role: 'Accountant', outletId: 'OUT-1', status: 'Active' }
    ],
    contacts: [
      { id: 'CNT-1', type: 'Customer', name: 'Rahul Sharma', phone: '9876543210', email: 'rahul@example.com', city: 'Bengaluru', gstin: '', points: 1240, balance: 0, tier: 'VIP' },
      { id: 'CNT-2', type: 'Customer', name: 'ABC Retail Pvt. Ltd.', phone: '9820112233', email: 'accounts@abcretail.in', city: 'Mumbai', gstin: '27AABCA5678K1Z2', points: 420, balance: 12500, tier: 'Repeat' },
      { id: 'CNT-3', type: 'Customer', name: 'Fresh Mart Superstore', phone: '9910445566', email: 'billing@freshmart.in', city: 'Pune', gstin: '27AAFCF3344M1Z9', points: 860, balance: 8900, tier: 'VIP' },
      { id: 'CNT-4', type: 'Customer', name: 'Meera Nair', phone: '9740119988', email: 'meera.n@example.com', city: 'Bengaluru', gstin: '', points: 310, balance: 0, tier: 'New' },
      { id: 'CNT-5', type: 'Supplier', name: 'Deccan Agro Foods', phone: '9845001122', email: 'orders@deccanagro.in', city: 'Mysuru', gstin: '29AABCD1122P1Z8', points: 0, balance: 28400, tier: 'Preferred' },
      { id: 'CNT-6', type: 'Supplier', name: 'Shree Cashew & Nuts', phone: '9822334455', email: 'sales@shreecashew.in', city: 'Mangaluru', gstin: '29AABCS9988R1Z4', points: 0, balance: 19200, tier: 'Preferred' },
      { id: 'CNT-7', type: 'Supplier', name: 'PureDairy Cooperative', phone: '9880776655', email: 'supply@puredairy.in', city: 'Anand', gstin: '24AAACP4455T1Z1', points: 0, balance: 0, tier: 'Standard' }
    ],
    items: [
      { id: 'ITM-101', sku: 'FNB001245', barcode: '890172518101', name: 'Kaju Katli (500g)', category: 'Sweets', hsn: '2106', gst: 5, cost: 490, price: 800, stock: 34, reorder: 12, unit: 'Box', batch: 'KK-2612', expiry: '2027-01-18', isRaw: false, sales90d: 142 },
      { id: 'ITM-102', sku: 'FNB001246', barcode: '890172518102', name: 'Motichoor Laddu (500g)', category: 'Sweets', hsn: '2106', gst: 5, cost: 240, price: 420, stock: 28, reorder: 10, unit: 'Box', batch: 'ML-2612', expiry: '2027-01-05', isRaw: false, sales90d: 118 },
      { id: 'ITM-103', sku: 'FNB001247', barcode: '890172518103', name: 'Rasgulla (1kg)', category: 'Sweets', hsn: '2106', gst: 5, cost: 210, price: 360, stock: 22, reorder: 10, unit: 'Tin', batch: 'RG-2611', expiry: '2027-02-15', isRaw: false, sales90d: 96 },
      { id: 'ITM-104', sku: 'FNB001248', barcode: '890172518104', name: 'Gulab Jamun (1kg)', category: 'Sweets', hsn: '2106', gst: 5, cost: 220, price: 380, stock: 19, reorder: 8, unit: 'Tin', batch: 'GJ-2611', expiry: '2027-02-20', isRaw: false, sales90d: 88 },
      { id: 'ITM-105', sku: 'FNB001260', barcode: '890172518105', name: 'Namkeen Mix (500g)', category: 'Namkeen', hsn: '2106', gst: 12, cost: 130, price: 240, stock: 46, reorder: 15, unit: 'Pack', batch: 'NM-2610', expiry: '2027-04-10', isRaw: false, sales90d: 164 },
      { id: 'ITM-106', sku: 'FNB001262', barcode: '890172518106', name: 'Cupcake Box (6 pcs)', category: 'Bakery', hsn: '1905', gst: 18, cost: 190, price: 360, stock: 15, reorder: 8, unit: 'Box', batch: 'CC-2612', expiry: '2027-01-03', isRaw: false, sales90d: 74 },
      { id: 'ITM-107', sku: 'FNB001275', barcode: '890172518107', name: 'Fresh Orange Juice (1L)', category: 'Beverages', hsn: '2009', gst: 12, cost: 68, price: 120, stock: 54, reorder: 20, unit: 'Bottle', batch: 'OJ-2612', expiry: '2027-01-25', isRaw: false, sales90d: 130 },
      { id: 'ITM-108', sku: 'GROC00218', barcode: '890172518108', name: 'Premium Basmati Rice (5kg)', category: 'Grocery', hsn: '1006', gst: 5, cost: 420, price: 590, stock: 8, reorder: 15, unit: 'Bag', batch: 'BR-2609', expiry: '2027-09-01', isRaw: false, sales90d: 62 },
      { id: 'ITM-109', sku: 'GROC00184', barcode: '890172518109', name: 'Organic Toor Dal (2kg)', category: 'Grocery', hsn: '0713', gst: 0, cost: 260, price: 360, stock: 5, reorder: 12, unit: 'Bag', batch: 'TD-2610', expiry: '2027-08-12', isRaw: false, sales90d: 41 },
      { id: 'ITM-110', sku: 'GROC00209', barcode: '890172518110', name: 'Cold Pressed Oil (1L)', category: 'Grocery', hsn: '1508', gst: 5, cost: 280, price: 395, stock: 3, reorder: 10, unit: 'Bottle', batch: 'CP-2610', expiry: '2027-06-30', isRaw: false, sales90d: 53 },
      { id: 'ITM-111', sku: 'APP000311', barcode: '890172518111', name: 'Festive Gift Hamper (XL)', category: 'Sweets', hsn: '2106', gst: 18, cost: 920, price: 1650, stock: 14, reorder: 5, unit: 'Box', batch: 'FG-2608', expiry: '2027-03-31', isRaw: false, sales90d: 0 },
      { id: 'ITM-201', sku: 'RAW000001', barcode: '990000000001', name: 'Raw Cashew Nuts (kg)', category: 'Raw Material', hsn: '0801', gst: 5, cost: 740, price: 740, stock: 42, reorder: 15, unit: 'kg', batch: 'RC-2612', expiry: '2027-06-01', isRaw: true, sales90d: 0 },
      { id: 'ITM-202', sku: 'RAW000002', barcode: '990000000002', name: 'Refined Sugar (kg)', category: 'Raw Material', hsn: '1701', gst: 5, cost: 44, price: 44, stock: 120, reorder: 30, unit: 'kg', batch: 'RS-2612', expiry: '2027-12-01', isRaw: true, sales90d: 0 },
      { id: 'ITM-203', sku: 'RAW000003', barcode: '990000000003', name: 'Pure Cow Ghee (kg)', category: 'Raw Material', hsn: '0405', gst: 12, cost: 580, price: 580, stock: 28, reorder: 10, unit: 'kg', batch: 'PG-2612', expiry: '2027-05-01', isRaw: true, sales90d: 0 }
    ],
    recipes: [
      {
        id: 'BOM-1',
        name: 'Kaju Katli Standard Batch',
        outputItemId: 'ITM-101',
        outputQty: 10,
        ingredients: [
          { itemId: 'ITM-201', qty: 3.5 },
          { itemId: 'ITM-202', qty: 2.0 },
          { itemId: 'ITM-203', qty: 0.4 }
        ]
      },
      {
        id: 'BOM-2',
        name: 'Motichoor Laddu Batch',
        outputItemId: 'ITM-102',
        outputQty: 12,
        ingredients: [
          { itemId: 'ITM-202', qty: 3.0 },
          { itemId: 'ITM-203', qty: 1.5 }
        ]
      }
    ],
    productionRuns: [
      { id: 'PRD-201', date: '2026-12-26', recipeId: 'BOM-1', recipeName: 'Kaju Katli Standard Batch', batchNo: 'KK-2612-A', qtyProduced: 20, wastage: 0.5, totalCost: 6200, outletId: 'OUT-4', status: 'Completed' },
      { id: 'PRD-202', date: '2026-12-27', recipeId: 'BOM-2', recipeName: 'Motichoor Laddu Batch', batchNo: 'ML-2612-B', qtyProduced: 12, wastage: 0.2, totalCost: 1002, outletId: 'OUT-4', status: 'Completed' }
    ],
    purchases: [
      {
        id: 'PO-2026-101', date: '2026-12-20', supplierId: 'CNT-5', supplierName: 'Deccan Agro Foods',
        outletId: 'OUT-4', status: 'Received', subtotal: 21000, gst: 1050, total: 22050,
        lines: [{ itemId: 'ITM-108', name: 'Premium Basmati Rice (5kg)', qty: 50, cost: 420, gst: 5 }]
      },
      {
        id: 'PO-2026-102', date: '2026-12-25', supplierId: 'CNT-6', supplierName: 'Shree Cashew & Nuts',
        outletId: 'OUT-4', status: 'Ordered', subtotal: 14800, gst: 740, total: 15540,
        lines: [{ itemId: 'ITM-201', name: 'Raw Cashew Nuts (kg)', qty: 20, cost: 740, gst: 5 }]
      }
    ],
    invoices: [
      {
        id: 'INV-1042', date: '2026-12-27', customerId: 'CNT-2', customerName: 'ABC Retail Pvt. Ltd.',
        outletId: 'OUT-1', channel: 'B2B', paymentMode: 'Bank', status: 'Unpaid',
        subtotal: 11600, discount: 0, gst: 832, total: 12432,
        lines: [{ itemId: 'ITM-101', name: 'Kaju Katli (500g)', qty: 10, price: 800, cost: 490, gst: 5 }, { itemId: 'ITM-105', name: 'Namkeen Mix (500g)', qty: 15, price: 240, cost: 130, gst: 12 }]
      },
      {
        id: 'INV-1041', date: '2026-12-27', customerId: 'CNT-3', customerName: 'Fresh Mart Superstore',
        outletId: 'OUT-2', channel: 'B2B', paymentMode: 'UPI', status: 'Unpaid',
        subtotal: 8120, discount: 0, gst: 406, total: 8526,
        lines: [{ itemId: 'ITM-103', name: 'Rasgulla (1kg)', qty: 12, price: 360, cost: 210, gst: 5 }, { itemId: 'ITM-104', name: 'Gulab Jamun (1kg)', qty: 10, price: 380, cost: 220, gst: 5 }]
      },
      {
        id: 'INV-1040', date: '2026-12-27', customerId: 'CNT-1', customerName: 'Rahul Sharma',
        outletId: 'OUT-1', channel: 'POS', paymentMode: 'UPI', status: 'Paid',
        subtotal: 1640, discount: 164, gst: 74, total: 1550,
        lines: [{ itemId: 'ITM-101', name: 'Kaju Katli (500g)', qty: 1, price: 800, cost: 490, gst: 5 }, { itemId: 'ITM-102', name: 'Motichoor Laddu (500g)', qty: 2, price: 420, cost: 240, gst: 5 }]
      },
      {
        id: 'INV-1039', date: '2026-12-26', customerId: 'CNT-4', customerName: 'Meera Nair',
        outletId: 'OUT-3', channel: 'POS', paymentMode: 'Card', status: 'Paid',
        subtotal: 2160, discount: 0, gst: 324, total: 2484,
        lines: [{ itemId: 'ITM-106', name: 'Cupcake Box (6 pcs)', qty: 3, price: 360, cost: 190, gst: 18 }, { itemId: 'ITM-107', name: 'Fresh Orange Juice (1L)', qty: 9, price: 120, cost: 68, gst: 12 }]
      },
      {
        id: 'INV-1038', date: '2026-12-24', customerId: 'CNT-1', customerName: 'Rahul Sharma',
        outletId: 'OUT-1', channel: 'B2B', paymentMode: 'UPI', status: 'Paid',
        subtotal: 9600, discount: 0, gst: 480, total: 10080,
        lines: [{ itemId: 'ITM-101', name: 'Kaju Katli (500g)', qty: 12, price: 800, cost: 490, gst: 5 }]
      },
      {
        id: 'INV-1037', date: '2026-12-21', customerId: 'CNT-3', customerName: 'Fresh Mart Superstore',
        outletId: 'OUT-2', channel: 'B2B', paymentMode: 'Bank', status: 'Paid',
        subtotal: 14400, discount: 400, gst: 1680, total: 15680,
        lines: [{ itemId: 'ITM-105', name: 'Namkeen Mix (500g)', qty: 60, price: 240, cost: 130, gst: 12 }]
      }
    ],
    coupons: [
      { code: 'FESTIVE10', type: 'percent', value: 10, maxDiscount: 250, minOrder: 1000, status: 'Active', desc: '10% off up to ₹250 on orders above ₹1,000' },
      { code: 'SWEETS15', type: 'percent', value: 15, maxDiscount: 200, minOrder: 800, status: 'Active', desc: '15% off up to ₹200 on Sweets & Mithai' },
      { code: 'FLAT100', type: 'flat', value: 100, maxDiscount: 100, minOrder: 600, status: 'Active', desc: 'Flat ₹100 off on bills above ₹600' }
    ],
    expenses: [
      { id: 'EXP-1', date: '2026-12-21', category: 'Rent & Utilities', note: 'Weekly outlet lease accrual — Koramangala', amount: 4200, mode: 'Bank', outletId: 'OUT-1' },
      { id: 'EXP-2', date: '2026-12-23', category: 'Payroll', note: 'Store shift wages', amount: 6800, mode: 'Bank', outletId: 'OUT-1' },
      { id: 'EXP-3', date: '2026-12-25', category: 'Marketing', note: 'WhatsApp festive campaign', amount: 1850, mode: 'UPI', outletId: 'OUT-2' },
      { id: 'EXP-4', date: '2026-12-26', category: 'Logistics', note: 'Inter-store cold chain transfer', amount: 1200, mode: 'UPI', outletId: 'OUT-4' }
    ],
    stockLog: [
      { ts: '2026-12-27 11:20', item: 'Kaju Katli (500g)', delta: -1, reason: 'POS Sale INV-1040' },
      { ts: '2026-12-27 09:45', item: 'Motichoor Laddu (500g)', delta: +12, reason: 'Production Batch ML-2612-B' },
      { ts: '2026-12-26 16:10', item: 'Kaju Katli (500g)', delta: +20, reason: 'Production Batch KK-2612-A' }
    ],
    vinaHistory: []
  });

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items) && Array.isArray(parsed.invoices)) {
          return parsed;
        }
      }
    } catch (_) {}
    const fresh = SEED_STATE();
    save(fresh);
    return fresh;
  }

  let state = null;

  function save(next = state) {
    state = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  state = load();

  function reset() {
    state = SEED_STATE();
    save(state);
    return state;
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(Math.random() * 90 + 10)}`;
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function inr(n, decimals = 0) {
    const val = Number(n || 0);
    return '₹' + val.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  function getLowStockItems() {
    return state.items.filter((i) => i.stock <= i.reorder);
  }

  function getSlowMovingItems() {
    return state.items.filter((i) => !i.isRaw && i.stock > 0 && Number(i.sales90d || 0) === 0);
  }

  function computeMetrics(outletFilter = state.activeOutletId) {
    const invoices = outletFilter === 'all'
      ? state.invoices
      : state.invoices.filter((inv) => inv.outletId === outletFilter);

    const expenses = outletFilter === 'all'
      ? state.expenses
      : state.expenses.filter((e) => e.outletId === outletFilter);

    const totalSales = invoices.reduce((s, inv) => s + Number(inv.total || 0), 0);
    const totalOrders = invoices.length;
    const outputGst = invoices.reduce((s, inv) => s + Number(inv.gst || 0), 0);
    const cogs = invoices.reduce((s, inv) => {
      return s + (inv.lines || []).reduce((ls, l) => ls + Number(l.cost || l.price * 0.6) * Number(l.qty || 0), 0);
    }, 0);
    const receivables = invoices.filter((i) => i.status !== 'Paid').reduce((s, i) => s + Number(i.total || 0), 0);

    const inputGst = state.purchases.reduce((s, p) => s + Number(p.gst || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const inventoryValue = state.items.reduce((s, i) => s + Number(i.cost || 0) * Math.max(0, Number(i.stock || 0)), 0);
    const grossProfit = totalSales - outputGst - cogs;
    const netProfit = grossProfit - totalExpenses * 0.1; // scaled monthly display or exact below
    const exactNet = grossProfit - totalExpenses;
    const lowStockCount = getLowStockItems().length;

    // Business Health Index (0 - 900)
    const stockScore = Math.max(0, 300 - lowStockCount * 28);
    const marginScore = totalSales > 0 ? Math.min(300, Math.round((Math.max(0, grossProfit) / totalSales) * 650)) : 180;
    const collectionScore = totalSales > 0 ? Math.min(300, Math.round(((totalSales - receivables) / totalSales) * 300)) : 200;
    const bhiScore = Math.max(420, Math.min(890, stockScore + marginScore + collectionScore));
    const bhiPct = Math.round((bhiScore / 900) * 100);
    const bhiLabel = bhiPct >= 78 ? 'Healthy' : bhiPct >= 58 ? 'Moderate' : 'Attention';

    return {
      totalSales,
      totalOrders,
      inventoryValue,
      grossProfit,
      totalExpenses,
      exactNet,
      netProfitDisplay: netProfit,
      outputGst,
      inputGst,
      netGstPayable: Math.max(0, outputGst - inputGst),
      receivables,
      lowStockCount,
      bhiScore,
      bhiPct,
      bhiLabel
    };
  }

  function exportCSV(filename, rows) {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) =>
        headers
          .map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  global.VasyStore = {
    get state() { return state; },
    save,
    reset,
    uid,
    today,
    inr,
    getLowStockItems,
    getSlowMovingItems,
    computeMetrics,
    exportCSV
  };
})(window);
