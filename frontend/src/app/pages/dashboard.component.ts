import { Component, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ErpApiService } from '../services/erp-api.service';
import { DashboardResponse } from '../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="quick-actions">
      <a routerLink="/sales" class="btn-primary btn-sm">+ New Invoice</a>
      <a routerLink="/pos" class="btn-outline btn-sm">Open POS</a>
      <a routerLink="/items" class="btn-outline btn-sm">Manage SKUs</a>
      <a routerLink="/production" class="btn-outline btn-sm">Run Production Batch</a>
      <a routerLink="/vina" class="btn-vina btn-sm">✻ Ask vina AI</a>
    </div>

    @if (data(); as d) {
      <div class="grid-4">
        <div class="kpi-card">
          <div class="kpi-label">Total Sales</div>
          <div class="kpi-value">{{ api.inr(d.metrics.totalSales) }}</div>
          <div class="kpi-meta">{{ d.metrics.totalOrders }} invoices <span>· SQLite live</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Inventory Value</div>
          <div class="kpi-value">{{ api.inr(d.metrics.inventoryValue) }}</div>
          <div class="kpi-meta" [class.is-warn]="d.metrics.lowStockCount > 0">{{ d.metrics.lowStockCount }} low stock <span>alerts</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Receivables Pending</div>
          <div class="kpi-value">{{ api.inr(d.metrics.receivables) }}</div>
          <div class="kpi-meta" [class.is-warn]="d.metrics.unpaidCount > 0">{{ d.metrics.unpaidCount }} unpaid <span>invoices</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Gross Profit</div>
          <div class="kpi-value">{{ api.inr(d.metrics.grossProfit) }}</div>
          <div class="kpi-meta">Net GST due <span>{{ api.inr(d.metrics.netGstPayable) }}</span></div>
        </div>
      </div>

      <div class="dash-split">
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Sales Overview</h3>
              <p>{{ chartMode() === 'monthly' ? 'Last 12 months trend' : 'Last 7 days trend' }}</p>
            </div>
            <div class="seg-toggle">
              <button type="button" [class.is-active]="chartMode() === 'monthly'" (click)="chartMode.set('monthly')">Monthly</button>
              <button type="button" [class.is-active]="chartMode() === 'weekly'" (click)="chartMode.set('weekly')">Weekly</button>
            </div>
          </div>
          <div class="bar-chart">
            @for (val of activeChart().vals; track $index) {
              <div class="bar-col" [class.is-highlight]="$index >= activeChart().vals.length - 2">
                <div class="bar-rect" [style.height.%]="val"></div>
                <span>{{ activeChart().labels[$index] }}</span>
              </div>
            }
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Business Health Index (BHI)</h3><p>Live score from stock, margin &amp; collections</p></div>
            <span class="badge" [ngClass]="d.metrics.bhiPct >= 78 ? 'badge-success' : 'badge-warning'">{{ d.metrics.bhiLabel }}</span>
          </div>
          <div class="bhi-wrap">
            <svg viewBox="0 0 220 130">
              <path d="M 24 112 A 86 86 0 0 1 196 112" fill="none" stroke="#E4E8ED" stroke-width="18" stroke-linecap="round"/>
              <path d="M 24 112 A 86 86 0 0 1 196 112" fill="none" stroke="#22A7E0" stroke-width="18" stroke-linecap="round"
                    stroke-dasharray="270" [attr.stroke-dashoffset]="270 - (270 * d.metrics.bhiPct / 100)"/>
            </svg>
            <div class="bhi-center">
              <strong>{{ d.metrics.bhiPct }}%</strong>
              <small>{{ d.metrics.bhiScore }} / 900</small>
            </div>
          </div>
          <div class="horiz-bars mt-16">
            @for (o of d.metrics.outletSales; track o.outletId) {
              <div class="hbar-row">
                <span>{{ o.name.replace(' Flagship', '').replace(' Outlet', '') }}</span>
                <div class="hbar-track"><i [style.width.%]="maxOutlet() ? (o.total / maxOutlet()) * 100 : 0"></i></div>
                <strong>{{ api.inr(o.total) }}</strong>
              </div>
            }
          </div>
        </div>
      </div>

      <div class="dash-split">
        <div class="card">
          <div class="card-head">
            <div><h3>Recent Invoices</h3><p>Latest B2B &amp; POS billing activity</p></div>
            <a routerLink="/sales" class="btn-outline btn-xs">View all →</a>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Invoice</th><th>Customer</th><th>Channel</th><th class="num">Amount</th><th>Status</th></tr></thead>
              <tbody>
                @for (inv of d.recentInvoices; track inv.id) {
                  <tr>
                    <td class="mono"><strong>{{ inv.id }}</strong></td>
                    <td>{{ inv.customerName }}</td>
                    <td><span class="badge badge-info">{{ inv.channel }}</span></td>
                    <td class="num"><strong>{{ api.inr(inv.total) }}</strong></td>
                    <td><span class="badge" [ngClass]="inv.status === 'Paid' ? 'badge-success' : 'badge-warning'">{{ inv.status }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Low Stock Alerts</h3><p>Items at or below reorder level</p></div>
            @if (d.lowStock.length) {
              <button type="button" class="btn-vina btn-xs" (click)="createAutoPo(d.lowStock)">Auto PO ({{ d.lowStock.length }})</button>
            }
          </div>
          @for (it of d.lowStock; track it.id) {
            <div class="notif-row">
              <div>
                <strong>{{ it.name }}</strong>
                <div class="mono" style="font-size:11px;color:#8a93a1">{{ it.sku }} · Reorder at {{ it.reorder }}</div>
              </div>
              <div class="actions-cell">
                <span class="badge badge-danger">{{ it.stock }} left</span>
                <button type="button" class="btn-outline btn-xs" (click)="createSinglePo(it.id)">PO</button>
              </div>
            </div>
          } @empty {
            <p style="color:#168754;font-weight:600">All SKUs are well stocked!</p>
          }
        </div>
      </div>
    } @else {
      <div class="card" style="text-align:center;padding:40px;color:#8a93a1">Loading live dashboard from .NET 8 API…</div>
    }
  `
})
export class DashboardComponent {
  api = inject(ErpApiService);
  private router = inject(Router);
  data = signal<DashboardResponse | null>(null);
  chartMode = signal<'monthly' | 'weekly'>('monthly');

  private monthly = { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], vals: [38, 46, 44, 58, 52, 68, 64, 76, 71, 82, 91, 96] };
  private weekly = { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], vals: [58, 72, 66, 80, 88, 96, 78] };

  activeChart() { return this.chartMode() === 'monthly' ? this.monthly : this.weekly; }
  maxOutlet() { return Math.max(1, ...(this.data()?.metrics.outletSales.map((o) => o.total) || [1])); }

  constructor() {
    effect(() => {
      const outlet = this.api.activeOutletId();
      this.api.refreshTick();
      this.api.getDashboard(outlet).subscribe((res) => this.data.set(res));
    });
  }

  createSinglePo(id: string) {
    this.api.autoPo([id]).subscribe((po) => {
      this.api.toast(`Created Draft ${po.id}`);
      this.router.navigateByUrl('/purchase');
    });
  }

  createAutoPo(items: { id: string }[]) {
    this.api.autoPo(items.map((i) => i.id)).subscribe((po) => {
      this.api.toast(`Created Draft ${po.id} for ${items.length} item(s)`);
      this.router.navigateByUrl('/purchase');
    });
  }
}
