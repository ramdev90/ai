import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ErpApiService } from '../services/erp-api.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="quick-actions">
      <button type="button" class="btn-outline btn-sm" (click)="exportSales()">Export Sales CSV</button>
      <button type="button" class="btn-outline btn-sm" (click)="exportItems()">Export Inventory CSV</button>
      <button type="button" class="btn-outline btn-sm" (click)="exportContacts()">Export Contacts CSV</button>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Sales by Category</h3></div>
        <div class="horiz-bars">
          @for (c of categories(); track c.name) {
            <div class="hbar-row">
              <span>{{ c.name }}</span>
              <div class="hbar-track"><i [style.width.%]="maxCat() ? (c.total / maxCat()) * 100 : 0"></i></div>
              <strong>{{ api.inr(c.total) }}</strong>
            </div>
          }
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>Top-Selling SKUs</h3></div>
        <table class="data-table">
          <thead><tr><th>Product</th><th class="num">Units Sold</th></tr></thead>
          <tbody>
            @for (s of topSkus(); track s.name) {
              <tr><td><strong>{{ s.name }}</strong></td><td class="num">{{ s.qty }}</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ReportsComponent {
  api = inject(ErpApiService);
  categories = signal<{ name: string; total: number }[]>([]);
  topSkus = signal<{ name: string; qty: number }[]>([]);

  constructor() {
    this.api.getReports().subscribe((r) => {
      this.categories.set(r.categorySales);
      this.topSkus.set(r.topSkus);
    });
  }
  maxCat() { return Math.max(1, ...this.categories().map((c) => c.total)); }
  exportSales() { this.api.getInvoices().subscribe((r) => this.api.exportCsv('vasy-sales.csv', r)); }
  exportItems() { this.api.getItems().subscribe((r) => this.api.exportCsv('vasy-inventory.csv', r)); }
  exportContacts() { this.api.getContacts().subscribe((r) => this.api.exportCsv('vasy-contacts.csv', r)); }
}
