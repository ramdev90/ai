import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../services/erp-api.service';
import { Item, StockLog } from '../models';

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="module-toolbar">
      <div class="toolbar-filters">
        <select class="select-ctrl" [(ngModel)]="category" (ngModelChange)="load()">
          @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
        </select>
        <input class="input-ctrl" [(ngModel)]="search" (ngModelChange)="load()" placeholder="Search SKU, barcode, name…" />
        <span class="badge badge-info">Stock Value: {{ api.inr(totalValue()) }}</span>
      </div>
      <div class="actions-cell">
        <button type="button" class="btn-outline btn-sm" (click)="openLogs()">Audit Log</button>
        <button type="button" class="btn-outline btn-sm" (click)="api.exportCsv('vasy-inventory.csv', rows())">Export CSV</button>
        <button type="button" class="btn-primary btn-sm" (click)="openForm()">+ Add Item</button>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>SKU / Barcode</th><th>Item</th><th>Category</th><th class="num">Cost</th><th class="num">MRP</th><th class="num">GST</th><th>Stock</th><th>Expiry</th><th>Actions</th></tr></thead>
          <tbody>
            @for (i of rows(); track i.id) {
              <tr>
                <td class="mono"><strong>{{ i.sku }}</strong><div style="font-size:10.5px;color:#8a93a1">{{ i.barcode }}</div></td>
                <td><strong>{{ i.name }}</strong> @if (i.isRaw) { <span class="badge badge-neutral">RAW</span> }</td>
                <td>{{ i.category }}</td>
                <td class="num">{{ api.inr(i.cost) }}</td>
                <td class="num"><strong>{{ api.inr(i.price) }}</strong></td>
                <td class="num">{{ i.gst }}%</td>
                <td>
                  <div class="stock-stepper">
                    <button type="button" (click)="adjust(i, -1)">−</button>
                    <strong [class]="i.stock <= i.reorder ? 'badge badge-danger' : ''">{{ i.stock }} {{ i.unit }}</strong>
                    <button type="button" (click)="adjust(i, 1)">+</button>
                  </div>
                </td>
                <td class="mono">{{ i.expiry }}</td>
                <td class="actions-cell">
                  <button type="button" class="btn-outline btn-xs" (click)="labelItem = i">Label</button>
                  <button type="button" class="btn-outline btn-xs" (click)="openForm(i)">Edit</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (showForm) {
      <div class="modal-backdrop" (click)="showForm = false">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>{{ form.id ? 'Edit SKU' : 'New SKU' }}</h3><button class="modal-close" (click)="showForm = false">×</button></div>
          <form class="form-grid" (ngSubmit)="save()">
            <label class="field form-full">Product Name<input [(ngModel)]="form.name" name="name" required /></label>
            <label class="field">SKU<input [(ngModel)]="form.sku" name="sku" required /></label>
            <label class="field">Barcode<input [(ngModel)]="form.barcode" name="barcode" required /></label>
            <label class="field">Category<select [(ngModel)]="form.category" name="category"><option>Sweets</option><option>Namkeen</option><option>Bakery</option><option>Beverages</option><option>Grocery</option><option>Raw Material</option></select></label>
            <label class="field">Unit<input [(ngModel)]="form.unit" name="unit" /></label>
            <label class="field">Cost (₹)<input type="number" [(ngModel)]="form.cost" name="cost" required /></label>
            <label class="field">MRP (₹)<input type="number" [(ngModel)]="form.price" name="price" required /></label>
            <label class="field">GST %<select [(ngModel)]="form.gst" name="gst"><option [ngValue]="0">0%</option><option [ngValue]="5">5%</option><option [ngValue]="12">12%</option><option [ngValue]="18">18%</option></select></label>
            <label class="field">Stock<input type="number" [(ngModel)]="form.stock" name="stock" required /></label>
            <label class="field">Reorder<input type="number" [(ngModel)]="form.reorder" name="reorder" required /></label>
            <label class="field">Expiry<input type="date" [(ngModel)]="form.expiry" name="expiry" /></label>
            <div class="modal-actions form-full"><button type="submit" class="btn-primary">Save SKU</button></div>
          </form>
        </div>
      </div>
    }

    @if (labelItem; as it) {
      <div class="modal-backdrop" (click)="labelItem = null">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>Barcode Label</h3><button class="modal-close" (click)="labelItem = null">×</button></div>
          <div class="barcode-box">
            <strong>VasyERP Solutions Pvt. Ltd.</strong>
            <div style="margin-top:4px">{{ it.name }}</div>
            <div class="barcode-bars"></div>
            <div class="mono">{{ it.barcode }}</div>
            <div style="font-size:20px;font-weight:800;margin-top:8px">MRP {{ api.inr(it.price) }}</div>
            <small style="color:#8a93a1">Incl. GST {{ it.gst }}% · Batch {{ it.batch }}</small>
          </div>
          <div class="modal-actions"><button type="button" class="btn-primary" onclick="window.print()">Print</button></div>
        </div>
      </div>
    }

    @if (showLogs) {
      <div class="modal-backdrop" (click)="showLogs = false">
        <div class="modal-card is-wide" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>Stock Audit Trail</h3><button class="modal-close" (click)="showLogs = false">×</button></div>
          <table class="data-table">
            <thead><tr><th>Time</th><th>Item</th><th class="num">Delta</th><th>Reason</th></tr></thead>
            <tbody>
              @for (l of logs(); track l.id) {
                <tr><td class="mono">{{ l.ts }}</td><td><strong>{{ l.item }}</strong></td><td class="num"><span class="badge" [ngClass]="l.delta >= 0 ? 'badge-success' : 'badge-danger'">{{ l.delta >= 0 ? '+' + l.delta : l.delta }}</span></td><td>{{ l.reason }}</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `
})
export class ItemsComponent {
  api = inject(ErpApiService);
  rows = signal<Item[]>([]);
  logs = signal<StockLog[]>([]);
  categories = ['All', 'Sweets', 'Namkeen', 'Bakery', 'Beverages', 'Grocery', 'Raw Material'];
  category = 'All';
  search = '';
  showForm = false;
  showLogs = false;
  labelItem: Item | null = null;
  form: Partial<Item> = {};

  totalValue = computed(() => this.rows().reduce((s, i) => s + i.cost * Math.max(0, i.stock), 0));

  constructor() { this.load(); }
  load() { this.api.getItems(this.category, this.search).subscribe((r) => this.rows.set(r)); }
  adjust(it: Item, delta: number) { this.api.adjustStock(it.id, delta).subscribe(() => this.load()); }
  openLogs() { this.api.getStockLogs().subscribe((l) => { this.logs.set(l); this.showLogs = true; }); }
  openForm(it?: Item) {
    this.form = it ? { ...it } : { category: 'Sweets', unit: 'Box', gst: 5, cost: 100, price: 160, stock: 25, reorder: 10, sku: 'SKU' + Math.floor(10000 + Math.random() * 89999), barcode: '8901725' + Math.floor(10000 + Math.random() * 89999), expiry: '2027-06-30' };
    this.showForm = true;
  }
  save() {
    const req = this.form.id ? this.api.updateItem(this.form.id, this.form) : this.api.createItem(this.form);
    req.subscribe(() => { this.showForm = false; this.load(); this.api.toast('Inventory updated'); });
  }
}
