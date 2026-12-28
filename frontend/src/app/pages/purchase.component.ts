import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../services/erp-api.service';
import { Contact, Item, PurchaseOrder } from '../models';

@Component({
  selector: 'app-purchase',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="module-toolbar">
      <span class="badge badge-info">{{ rows().length }} Purchase Orders</span>
      <button type="button" class="btn-primary btn-sm" (click)="openNew()">+ Create Purchase Order</button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>PO #</th><th>Date</th><th>Supplier</th><th>Items</th><th class="num">Total</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            @for (p of rows(); track p.id) {
              <tr>
                <td class="mono"><strong>{{ p.id }}</strong></td>
                <td class="mono">{{ p.date }}</td>
                <td>{{ p.supplierName }}</td>
                <td>{{ p.lines.length }} item(s)</td>
                <td class="num"><strong>{{ api.inr(p.total) }}</strong></td>
                <td><span class="badge" [ngClass]="p.status === 'Received' ? 'badge-success' : p.status === 'Ordered' ? 'badge-info' : 'badge-warning'">{{ p.status }}</span></td>
                <td class="actions-cell">
                  @if (p.status === 'Draft') {
                    <button type="button" class="btn-outline btn-xs" (click)="setStatus(p, 'Ordered')">Mark Ordered</button>
                  }
                  @if (p.status !== 'Received') {
                    <button type="button" class="btn-primary btn-xs" (click)="setStatus(p, 'Received')">Receive GRN</button>
                  } @else {
                    <span style="font-size:12px;color:#168754;font-weight:600">✓ Stocked</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (showModal) {
      <div class="modal-backdrop" (click)="showModal = false">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>Create Supplier PO</h3><button class="modal-close" (click)="showModal = false">×</button></div>
          <form class="form-grid" (ngSubmit)="create()">
            <label class="field form-full">Supplier<select [(ngModel)]="supplierId" name="supplierId">@for (s of suppliers(); track s.id) { <option [value]="s.id">{{ s.name }}</option> }</select></label>
            <label class="field form-full">Item<select [(ngModel)]="itemId" name="itemId">@for (i of items(); track i.id) { <option [value]="i.id">{{ i.name }} ({{ i.stock }} left)</option> }</select></label>
            <label class="field">Qty<input type="number" min="1" [(ngModel)]="qty" name="qty" required /></label>
            <label class="field">Deliver To<select [(ngModel)]="outletId" name="outletId">@for (o of api.outlets(); track o.id) { <option [value]="o.id">{{ o.name }}</option> }</select></label>
            <div class="modal-actions form-full"><button type="submit" class="btn-primary">Create PO</button></div>
          </form>
        </div>
      </div>
    }
  `
})
export class PurchaseComponent {
  api = inject(ErpApiService);
  rows = signal<PurchaseOrder[]>([]);
  suppliers = signal<Contact[]>([]);
  items = signal<Item[]>([]);
  showModal = false;
  supplierId = '';
  itemId = '';
  qty = 20;
  outletId = 'OUT-4';

  constructor() { this.load(); }
  load() {
    this.api.getPurchases().subscribe((r) => this.rows.set(r));
    this.api.getContacts('Supplier').subscribe((s) => { this.suppliers.set(s); if (!this.supplierId && s[0]) this.supplierId = s[0].id; });
    this.api.getItems().subscribe((i) => { this.items.set(i); if (!this.itemId && i[0]) this.itemId = i[0].id; });
  }
  openNew() { this.showModal = true; }
  create() {
    this.api.createPurchase({ supplierId: this.supplierId, outletId: this.outletId, lines: [{ itemId: this.itemId, qty: this.qty }] })
      .subscribe(() => { this.showModal = false; this.load(); this.api.toast('Purchase Order created'); });
  }
  setStatus(p: PurchaseOrder, status: string) {
    this.api.updatePurchaseStatus(p.id, status).subscribe(() => {
      this.load();
      this.api.toast(status === 'Received' ? `GRN received — stock updated for ${p.id}` : `${p.id} marked ${status}`);
    });
  }
}
