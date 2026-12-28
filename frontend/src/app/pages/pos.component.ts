import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../services/erp-api.service';
import { Contact, Coupon, Invoice, Item } from '../models';

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="pos-grid">
      <div class="card">
        <div class="module-toolbar" style="margin-bottom:10px">
          <div class="seg-toggle">
            @for (m of ['Walk In', 'Delivery']; track m) {
              <button type="button" [class.is-active]="mode === m" (click)="mode = m">{{ m }}</button>
            }
          </div>
          <select class="select-ctrl" [(ngModel)]="customerId" style="height:34px">
            @for (c of customers(); track c.id) {
              <option [value]="c.id">{{ c.name }} ({{ c.points }} pts)</option>
            }
          </select>
        </div>

        <div class="table-wrap" style="max-height:250px;overflow-y:auto">
          <table class="data-table">
            <thead><tr><th>Item</th><th>Qty</th><th class="num">Amount</th></tr></thead>
            <tbody>
              @for (entry of cartList(); track entry.item.id) {
                <tr>
                  <td><strong>{{ entry.item.name }}</strong><div class="mono" style="font-size:10.5px;color:#8a93a1">GST {{ entry.item.gst }}% · {{ api.inr(entry.item.price) }}</div></td>
                  <td>
                    <div class="stock-stepper">
                      <button type="button" (click)="updateQty(entry.item, -1)">−</button>
                      <span>{{ entry.qty }}</span>
                      <button type="button" (click)="updateQty(entry.item, 1)">+</button>
                    </div>
                  </td>
                  <td class="num"><strong>{{ api.inr(entry.item.price * entry.qty) }}</strong></td>
                </tr>
              } @empty {
                <tr><td colspan="3" style="text-align:center;color:#8a93a1;padding:24px">Click products on the right to add to bill</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div style="display:flex;gap:8px;margin-top:12px">
          <input class="input-ctrl" [(ngModel)]="couponInput" placeholder="Coupon (FESTIVE10 / SWEETS15)" style="flex:1" />
          <button type="button" class="btn-outline btn-sm" (click)="applyCoupon()">Apply</button>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin-top:8px;color:#5b6472">
          <input type="checkbox" [(ngModel)]="redeemPts" /> Redeem loyalty points (up to ₹200 off)
        </label>

        <div class="pos-summary">
          <div class="sum-row"><span>Subtotal</span><strong>{{ api.inr(totals().subtotal) }}</strong></div>
          <div class="sum-row"><span>Discount {{ totals().couponCode ? '(' + totals().couponCode + ')' : '' }}</span><strong style="color:#168754">- {{ api.inr(totals().discount) }}</strong></div>
          <div class="sum-row"><span>CGST + SGST</span><strong>{{ api.inr(totals().gst) }}</strong></div>
          <div class="sum-total"><span>Amount Due</span><strong>{{ api.inr(totals().total) }}</strong></div>
        </div>

        <div class="pay-btn-row">
          <button type="button" class="btn-primary btn-sm" (click)="checkout('UPI')">UPI (F5)</button>
          <button type="button" class="btn-outline btn-sm" (click)="checkout('Card')">Card (F3)</button>
          <button type="button" class="btn-outline btn-sm" (click)="checkout('Cash')">Cash (F4)</button>
          <button type="button" class="btn-outline btn-sm" (click)="checkout('Split')">Split (F12)</button>
        </div>
      </div>

      <div class="card">
        <input class="input-ctrl" [(ngModel)]="search" placeholder="Scan barcode or search product…" style="width:100%;margin-bottom:10px" />
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
          @for (c of categories(); track c) {
            <button type="button" class="pill-btn" [class.is-active]="cat === c" (click)="cat = c">{{ c === 'all' ? 'All Items' : c }}</button>
          }
        </div>
        <div class="pos-items-grid">
          @for (it of filteredItems(); track it.id) {
            <button type="button" class="pos-tile" [disabled]="it.stock <= 0" (click)="updateQty(it, 1)">
              <span class="sku-tag">{{ it.sku }}</span>
              <strong>{{ it.name }}</strong>
              <small style="color:#8a93a1">{{ it.stock }} {{ it.unit }} · GST {{ it.gst }}%</small>
              <div class="pos-tile-foot"><span>{{ api.inr(it.price) }}</span><span class="pos-plus">+</span></div>
            </button>
          }
        </div>
      </div>
    </div>

    @if (receipt; as inv) {
      <div class="modal-backdrop" (click)="receipt = null">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>Receipt — {{ inv.id }}</h3><button class="modal-close" (click)="receipt = null">×</button></div>
          <p style="margin:0 0 12px;color:#168754;font-weight:700">✓ Paid {{ api.inr(inv.total) }} via {{ inv.paymentMode }} · Saved to SQLite</p>
          <div class="sum-row"><span>Customer</span><strong>{{ inv.customerName }}</strong></div>
          <div class="sum-row"><span>Subtotal</span><strong>{{ api.inr(inv.subtotal) }}</strong></div>
          <div class="sum-row"><span>Discount</span><strong>- {{ api.inr(inv.discount) }}</strong></div>
          <div class="sum-row"><span>GST</span><strong>{{ api.inr(inv.gst) }}</strong></div>
          <div class="sum-total"><span>Total Paid</span><strong>{{ api.inr(inv.total) }}</strong></div>
          <div class="modal-actions"><button type="button" class="btn-primary" onclick="window.print()">Print Receipt</button></div>
        </div>
      </div>
    }
  `
})
export class PosComponent {
  api = inject(ErpApiService);
  items = signal<Item[]>([]);
  customers = signal<Contact[]>([]);
  coupons = signal<Coupon[]>([]);
  cart = signal<Map<string, number>>(new Map([['ITM-101', 1], ['ITM-102', 2]]));

  mode = 'Walk In';
  customerId = 'CNT-1';
  cat = 'all';
  search = '';
  couponInput = '';
  appliedCoupon = signal<string>('');
  redeemPts = false;
  receipt: Invoice | null = null;

  categories = computed(() => ['all', ...new Set(this.items().map((i) => i.category))]);
  filteredItems = computed(() => this.items().filter((i) =>
    (this.cat === 'all' || i.category === this.cat) &&
    (!this.search || i.name.toLowerCase().includes(this.search.toLowerCase()) || i.sku.toLowerCase().includes(this.search.toLowerCase()) || i.barcode.includes(this.search))
  ));

  cartList = computed(() => {
    const map = this.cart();
    const out: { item: Item; qty: number }[] = [];
    map.forEach((qty, id) => {
      const it = this.items().find((x) => x.id === id);
      if (it && qty > 0) out.push({ item: it, qty });
    });
    return out;
  });

  totals = computed(() => {
    let subtotal = 0, rawGst = 0;
    for (const e of this.cartList()) {
      subtotal += e.item.price * e.qty;
      rawGst += e.item.price * e.qty * e.item.gst / 100;
    }
    let discount = 0;
    let couponCode = '';
    const cpn = this.coupons().find((c) => c.code.toUpperCase() === this.appliedCoupon().toUpperCase() && c.status === 'Active');
    if (cpn && subtotal >= cpn.minOrder) {
      couponCode = cpn.code;
      discount = cpn.type === 'percent' ? Math.min(subtotal * cpn.value / 100, cpn.maxDiscount) : cpn.value;
    }
    if (this.redeemPts) {
      const cust = this.customers().find((c) => c.id === this.customerId);
      if (cust) discount += Math.min(cust.points * 0.25, 200, Math.max(0, subtotal - discount));
    }
    discount = Math.round(discount);
    const ratio = subtotal > 0 ? Math.max(0, subtotal - discount) / subtotal : 0;
    const gst = Math.round(rawGst * ratio);
    return { subtotal, discount, gst, total: Math.max(0, Math.round(subtotal - discount + gst)), couponCode };
  });

  constructor() { this.load(); }
  load() {
    this.api.getItems('All', '', true).subscribe((i) => this.items.set(i));
    this.api.getContacts('Customer').subscribe((c) => this.customers.set(c));
    this.api.getCoupons().subscribe((c) => this.coupons.set(c));
  }

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (e.key === 'F5') { e.preventDefault(); this.checkout('UPI'); }
    if (e.key === 'F3') { e.preventDefault(); this.checkout('Card'); }
    if (e.key === 'F4') { e.preventDefault(); this.checkout('Cash'); }
    if (e.key === 'F12') { e.preventDefault(); this.checkout('Split'); }
  }

  updateQty(it: Item, delta: number) {
    const next = new Map(this.cart());
    const q = (next.get(it.id) || 0) + delta;
    if (q <= 0) next.delete(it.id);
    else if (q <= it.stock) next.set(it.id, q);
    else this.api.toast(`Only ${it.stock} left in stock`);
    this.cart.set(next);
  }

  applyCoupon() {
    this.appliedCoupon.set(this.couponInput.trim().toUpperCase());
    this.api.toast(this.totals().couponCode ? `Applied ${this.totals().couponCode}` : 'Coupon invalid or min. order not met');
  }

  checkout(method: string) {
    const list = this.cartList();
    if (!list.length) return this.api.toast('Add items to checkout');
    this.api.createInvoice({
      customerId: this.customerId,
      outletId: this.api.activeOutletId(),
      channel: 'POS',
      paymentMode: method,
      status: 'Paid',
      discount: 0,
      couponCode: this.totals().couponCode || null,
      redeemPoints: this.redeemPts,
      lines: list.map((e) => ({ itemId: e.item.id, qty: e.qty }))
    }).subscribe((inv) => {
      this.receipt = inv;
      this.cart.set(new Map());
      this.couponInput = '';
      this.appliedCoupon.set('');
      this.redeemPts = false;
      this.load();
      this.api.toast(`✓ Paid ${this.api.inr(inv.total)} via ${method} — ${inv.id}`);
    });
  }
}
