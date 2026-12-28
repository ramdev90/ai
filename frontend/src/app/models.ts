export interface Outlet {
  id: string;
  name: string;
  city: string;
  type: string;
  manager: string;
  status: string;
  sales?: number;
  orders?: number;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
  outletId: string;
  status: string;
}

export interface Contact {
  id: string;
  type: 'Customer' | 'Supplier' | string;
  name: string;
  phone: string;
  email: string;
  city: string;
  gstin: string;
  points: number;
  balance: number;
  tier: string;
}

export interface Item {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  hsn: string;
  gst: number;
  cost: number;
  price: number;
  stock: number;
  reorder: number;
  unit: string;
  batch: string;
  expiry: string;
  isRaw: boolean;
  sales90d: number;
}

export interface StockLog {
  id: number;
  ts: string;
  item: string;
  delta: number;
  reason: string;
}

export interface RecipeIngredient {
  id?: number;
  recipeId?: string;
  itemId: string;
  qty: number;
}

export interface Recipe {
  id: string;
  name: string;
  outputItemId: string;
  outputQty: number;
  ingredients: RecipeIngredient[];
}

export interface ProductionRun {
  id: string;
  date: string;
  recipeId: string;
  recipeName: string;
  batchNo: string;
  qtyProduced: number;
  wastage: number;
  totalCost: number;
  outletId: string;
  status: string;
}

export interface PurchaseLine {
  itemId: string;
  name: string;
  qty: number;
  cost: number;
  gst: number;
}

export interface PurchaseOrder {
  id: string;
  date: string;
  supplierId: string;
  supplierName: string;
  outletId: string;
  status: string;
  subtotal: number;
  gst: number;
  total: number;
  lines: PurchaseLine[];
}

export interface InvoiceLine {
  itemId: string;
  name: string;
  qty: number;
  price: number;
  cost: number;
  gst: number;
}

export interface Invoice {
  id: string;
  date: string;
  customerId: string;
  customerName: string;
  outletId: string;
  channel: string;
  paymentMode: string;
  status: string;
  subtotal: number;
  discount: number;
  gst: number;
  total: number;
  lines: InvoiceLine[];
}

export interface Coupon {
  code: string;
  type: 'percent' | 'flat' | string;
  value: number;
  maxDiscount: number;
  minOrder: number;
  status: string;
  desc: string;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  note: string;
  amount: number;
  mode: string;
  outletId: string;
}

export interface OutletSales {
  outletId: string;
  name: string;
  total: number;
  orders: number;
}

export interface DashboardMetrics {
  totalSales: number;
  totalOrders: number;
  inventoryValue: number;
  grossProfit: number;
  totalExpenses: number;
  exactNet: number;
  outputGst: number;
  inputGst: number;
  netGstPayable: number;
  receivables: number;
  lowStockCount: number;
  unpaidCount: number;
  bhiScore: number;
  bhiPct: number;
  bhiLabel: string;
  outletSales: OutletSales[];
}

export interface DashboardResponse {
  metrics: DashboardMetrics;
  recentInvoices: Invoice[];
  lowStock: Item[];
}

export interface GstSlab {
  slab: number;
  taxable: number;
  cgst: number;
  sgst: number;
  totalGst: number;
}

export interface VinaRow {
  label: string;
  meta: string;
  value: string;
  highlight?: boolean;
}

export interface VinaResponse {
  reply: string;
  citation: string;
  kind: string;
  rows?: VinaRow[];
  poItemIds?: string[];
}
