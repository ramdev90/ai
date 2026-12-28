import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  Contact, Coupon, DashboardMetrics, DashboardResponse, Expense, GstSlab,
  Invoice, Item, Outlet, ProductionRun, PurchaseOrder, Recipe, StaffUser,
  StockLog, VinaResponse
} from '../models';

@Injectable({ providedIn: 'root' })
export class ErpApiService {
  private http = inject(HttpClient);
  private base = '/api';

  activeOutletId = signal<string>('all');
  outlets = signal<Outlet[]>([]);
  contactsCount = signal<number>(0);
  lowStockCount = signal<number>(0);
  toastMsg = signal<string>('');
  refreshTick = signal<number>(0);

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  toast(msg: string) {
    this.toastMsg.set(msg);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastMsg.set(''), 2800);
  }

  triggerRefresh() {
    this.refreshTick.update((n) => n + 1);
    this.syncBadges();
  }

  syncBadges() {
    this.getOutlets().subscribe((o) => this.outlets.set(o));
    this.getContacts().subscribe((c) => this.contactsCount.set(c.length));
    this.getItems().subscribe((items) => this.lowStockCount.set(items.filter((i) => i.stock <= i.reorder).length));
  }

  inr(n: number | undefined | null): string {
    return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }

  exportCsv(filename: string, rows: Record<string, any>[]) {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    this.toast(`Downloaded ${filename}`);
  }

  getDashboard(outletId = this.activeOutletId()): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(`${this.base}/dashboard?outletId=${encodeURIComponent(outletId)}`);
  }

  askVina(query: string): Observable<VinaResponse> {
    return this.http.post<VinaResponse>(`${this.base}/vina/ask`, { query });
  }

  getOutlets(): Observable<Outlet[]> {
    return this.http.get<Outlet[]>(`${this.base}/outlets`);
  }
  createOutlet(payload: Partial<Outlet>): Observable<Outlet> {
    return this.http.post<Outlet>(`${this.base}/outlets`, payload).pipe(tap(() => this.triggerRefresh()));
  }

  getUsers(): Observable<StaffUser[]> {
    return this.http.get<StaffUser[]>(`${this.base}/users`);
  }
  createUser(payload: Partial<StaffUser>): Observable<StaffUser> {
    return this.http.post<StaffUser>(`${this.base}/users`, payload);
  }
  toggleUser(id: string): Observable<StaffUser> {
    return this.http.patch<StaffUser>(`${this.base}/users/${id}/toggle`, {});
  }

  getContacts(type = 'All', search = ''): Observable<Contact[]> {
    return this.http.get<Contact[]>(`${this.base}/contacts?type=${encodeURIComponent(type)}&search=${encodeURIComponent(search)}`);
  }
  createContact(payload: Partial<Contact>): Observable<Contact> {
    return this.http.post<Contact>(`${this.base}/contacts`, payload).pipe(tap(() => this.triggerRefresh()));
  }
  updateContact(id: string, payload: Partial<Contact>): Observable<Contact> {
    return this.http.put<Contact>(`${this.base}/contacts/${id}`, payload);
  }
  deleteContact(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/contacts/${id}`).pipe(tap(() => this.triggerRefresh()));
  }

  getItems(category = 'All', search = '', sellableOnly = false): Observable<Item[]> {
    return this.http.get<Item[]>(
      `${this.base}/items?category=${encodeURIComponent(category)}&search=${encodeURIComponent(search)}&sellableOnly=${sellableOnly}`
    );
  }
  getStockLogs(): Observable<StockLog[]> {
    return this.http.get<StockLog[]>(`${this.base}/items/stock-logs`);
  }
  createItem(payload: Partial<Item>): Observable<Item> {
    return this.http.post<Item>(`${this.base}/items`, payload).pipe(tap(() => this.triggerRefresh()));
  }
  updateItem(id: string, payload: Partial<Item>): Observable<Item> {
    return this.http.put<Item>(`${this.base}/items/${id}`, payload).pipe(tap(() => this.triggerRefresh()));
  }
  adjustStock(id: string, delta: number, reason = 'Manual Adjustment'): Observable<Item> {
    return this.http.patch<Item>(`${this.base}/items/${id}/stock`, { delta, reason }).pipe(tap(() => this.triggerRefresh()));
  }

  getRecipes(): Observable<Recipe[]> {
    return this.http.get<Recipe[]>(`${this.base}/production/recipes`);
  }
  getProductionRuns(): Observable<ProductionRun[]> {
    return this.http.get<ProductionRun[]>(`${this.base}/production/runs`);
  }
  runBatch(recipeId: string): Observable<ProductionRun> {
    return this.http.post<ProductionRun>(`${this.base}/production/recipes/${recipeId}/run`, {}).pipe(tap(() => this.triggerRefresh()));
  }

  getPurchases(): Observable<PurchaseOrder[]> {
    return this.http.get<PurchaseOrder[]>(`${this.base}/purchases`);
  }
  createPurchase(payload: { supplierId: string; outletId: string; lines: { itemId: string; qty: number }[] }): Observable<PurchaseOrder> {
    return this.http.post<PurchaseOrder>(`${this.base}/purchases`, payload);
  }
  autoPo(itemIds: string[]): Observable<PurchaseOrder> {
    return this.http.post<PurchaseOrder>(`${this.base}/purchases/auto-low-stock`, { itemIds });
  }
  updatePurchaseStatus(id: string, status: string): Observable<PurchaseOrder> {
    return this.http.patch<PurchaseOrder>(`${this.base}/purchases/${id}/status`, { status }).pipe(tap(() => this.triggerRefresh()));
  }

  getInvoices(status = 'All'): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.base}/sales?status=${encodeURIComponent(status)}`);
  }
  createInvoice(payload: any): Observable<Invoice> {
    return this.http.post<Invoice>(`${this.base}/sales`, payload).pipe(tap(() => this.triggerRefresh()));
  }
  markInvoicePaid(id: string): Observable<Invoice> {
    return this.http.patch<Invoice>(`${this.base}/sales/${id}/pay`, {}).pipe(tap(() => this.triggerRefresh()));
  }

  getCoupons(): Observable<Coupon[]> {
    return this.http.get<Coupon[]>(`${this.base}/coupons`);
  }
  createCoupon(payload: Partial<Coupon>): Observable<Coupon> {
    return this.http.post<Coupon>(`${this.base}/coupons`, payload);
  }
  deleteCoupon(code: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/coupons/${encodeURIComponent(code)}`);
  }

  getAccounting(): Observable<{ metrics: DashboardMetrics; slabs: GstSlab[]; expenses: Expense[] }> {
    return this.http.get<{ metrics: DashboardMetrics; slabs: GstSlab[]; expenses: Expense[] }>(`${this.base}/accounting`);
  }
  createExpense(payload: Partial<Expense>): Observable<Expense> {
    return this.http.post<Expense>(`${this.base}/expenses`, payload).pipe(tap(() => this.triggerRefresh()));
  }

  getReports(): Observable<{ categorySales: { name: string; total: number }[]; topSkus: { name: string; qty: number }[] }> {
    return this.http.get<{ categorySales: { name: string; total: number }[]; topSkus: { name: string; qty: number }[] }>(`${this.base}/reports`);
  }

  resetDemo(): Observable<any> {
    return this.http.post(`${this.base}/system/reset`, {}).pipe(tap(() => this.triggerRefresh()));
  }
}
