import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../services/erp-api.service';
import { Contact, Invoice, Item } from '../models';

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="module-toolbar">
      <div class="seg-toggle">
        @for (s of ['All', 'Paid', 'Unpaid']; track s) {
          <button type="button" [class.is-active]="filter === s" (click)="filter = s; load()">{{ s }}</button>
        }
      </div>
      <div class="actions-cell">
        <button type="button" class="btn-outline btn-sm" (click)="api.exportCsv('vasy-sales.csv', rows())">Export CSV</button>
        <button type="button" class="btn-primary btn-sm" (click)="showNew = true">+ New Invoice</button>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Invoice #</th><th>Date</th><th>Customer</th><th>Channel</th><th class="num">GST</th><th class="num">Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            @for (inv of rows(); track inv.id) {
              <tr>
                <td class="mono"><strong>{{ inv.id }}</strong></td>
                <td class="mono">{{ inv.date }}</td>
                <td>{{ inv.customerName }}</td>
                <td><span class="badge badge-info">{{ inv.channel }}</span></td>
                <td class="num">{{ api.inr(inv.gst) }}</td>
                <td class="num"><strong>{{ api.inr(inv.total) }}</strong></td>
                <td><span class="badge" [ngClass]="inv.status === 'Paid' ? 'badge-success' : 'badge-warning'">{{ inv.status }}</span></td>
                <td class="actions-cell">
                  @if (inv.status !== 'Paid') {
                    <button type="button" class="btn-primary btn-xs" (click)="pay(inv.id)">Mark Paid</button>
                  }
                  <button type="button" class="btn-outline btn-xs" (click)="printInv = inv">Print</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (showNew) {
      <div class="modal-backdrop" (click)="showNew = false">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>Create GST Invoice</h3><button class="modal-close" (click)="showNew = false">×</button></div>
          <form class="form-grid" (ngSubmit)="create()">
            <label class="field">Customer<select [(ngModel)]="form.customerId" name="customerId">@for (c of customers(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }</select></label>
            <label class="field">Outlet<select [(ngModel)]="form.outletId" name="outletId">@for (o of api.outlets(); track o.id) { <option [value]="o.id">{{ o.name }}</option> }</select></label>
            <label class="field form-full">Item<select [(ngModel)]="form.itemId" name="itemId">@for (i of items(); track i.id) { <option [value]="i.id">{{ i.name }} — {{ api.inr(i.price) }} (GST {{ i.gst }}%)</option> }</select></label>
            <label class="field">Qty<input type="number" min="1" [(ngModel)]="form.qty" name="qty" required /></label>
            <label class="field">Discount (₹)<input type="number" min="0" [(ngModel)]="form.discount" name="discount" /></label>
            <label class="field">Mode<select [(ngModel)]="form.paymentMode" name="paymentMode"><option>UPI</option><option>Bank</option><option>Card</option><option>Cash</option></select></label>
            <label class="field">Status<select [(ngModel)]="form.status" name="status"><option>Paid</option><option>Unpaid</option></select></label>
            <div class="modal-actions form-full"><button type="submit" class="btn-primary">Generate Invoice</button></div>
          </form>
        </div>
      </div>
    }

    @if (printInv; as inv) {
      <div class="modal-backdrop" (click)="printInv = null">
        <div class="modal-card is-wide" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>GST Tax Invoice — {{ inv.id }}</h3><button class="modal-close" (click)="printInv = null">×</button></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:14px">
            <div><strong>VasyERP Solutions Pvt. Ltd.</strong><div class="mono" style="font-size:11.5px;color:#5b6472">GSTIN: 24AABCV1234F1Z5</div></div>
            <div style="text-align:right"><strong>{{ inv.customerName }}</strong><div class="mono" style="font-size:11.5px">{{ inv.date }} · {{ inv.status }} ({{ inv.paymentMode }})</div></div>
          </div>
          <table class="data-table">
            <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">GST</th><th class="num">Amount</th></tr></thead>
            <tbody>
              @for (l of inv.lines; track $index) {
                <tr><td>{{ l.name }}</td><td class="num">{{ l.qty }}</td><td class="num">{{ api.inr(l.price) }}</td><td class="num">{{ l.gst }}%</td><td class="num"><strong>{{ api.inr(l.qty * l.price) }}</strong></td></tr>
              }
            </tbody>
          </table>
          <div style="max-width:260px;margin:14px 0 0 auto">
            <div class="sum-row"><span>Subtotal</span><strong>{{ api.inr(inv.subtotal) }}</strong></div>
            <div class="sum-row"><span>Discount</span><strong>- {{ api.inr(inv.discount) }}</strong></div>
            <div class="sum-row"><span>CGST + SGST</span><strong>{{ api.inr(inv.gst) }}</strong></div>
            <div class="sum-total" style="font-size:16px"><span>Grand Total</span><strong>{{ api.inr(inv.total) }}</strong></div>
          </div>
          <div class="modal-actions"><button type="button" class="btn-primary" onclick="window.print()">Print Invoice</button></div>
        </div>
      </div>
    }
  `
})
export class SalesComponent {
  api = inject(ErpApiService);
  rows = signal<Invoice[]>([]);
  customers = signal<Contact[]>([]);
  items = signal<Item[]>([]);
  filter = 'All';
  showNew = false;
  printInv: Invoice | null = null;
  form = { customerId: '', outletId: 'OUT-1', itemId: '', qty: 2, discount: 0, paymentMode: 'UPI', status: 'Paid' };

  constructor() { this.load(); }
  load() {
    this.api.getInvoices(this.filter).subscribe((r) => this.rows.set(r));
    this.api.getContacts('Customer').subscribe((c) => { this.customers.set(c); if (!this.form.customerId && c[0]) this.form.customerId = c[0].id; });
    this.api.getItems('All', '', true).subscribe((i) => { this.items.set(i); if (!this.form.itemId && i[0]) this.form.itemId = i[0].id; });
  }
  pay(id: string) { this.api.markInvoicePaid(id).subscribe(() => { this.load(); this.api.toast(`${id} marked Paid`); }); }
  create() {
    this.api.createInvoice({
      customerId: this.form.customerId, outletId: this.form.outletId, channel: 'B2B',
      paymentMode: this.form.paymentMode, status: this.form.status, discount: this.form.discount,
      couponCode: null, redeemPoints: false, lines: [{ itemId: this.form.itemId, qty: this.form.qty }]
    }).subscribe((inv) => { this.showNew = false; this.printInv = inv; this.load(); this.api.toast(`Created ${inv.id}`); });
  }
}
