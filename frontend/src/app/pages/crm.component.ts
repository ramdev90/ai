import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../services/erp-api.service';
import { Contact, Coupon } from '../models';

@Component({
  selector: 'app-crm',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="grid-2">
      <div class="card">
        <div class="card-head">
          <div><h3>Coupons &amp; Offers</h3><p>Active codes automatically work inside Point of Sale</p></div>
          <button type="button" class="btn-primary btn-xs" (click)="showModal = true">+ New Coupon</button>
        </div>
        @for (c of coupons(); track c.code) {
          <div class="notif-row">
            <div>
              <strong class="mono" style="color:#0f6d99">{{ c.code }}</strong>
              <div style="font-size:12px;color:#5b6472">{{ c.desc }}</div>
            </div>
            <div class="actions-cell">
              <span class="badge badge-success">{{ c.status }}</span>
              <button type="button" class="btn-danger-ghost" (click)="del(c.code)">×</button>
            </div>
          </div>
        }
      </div>

      <div class="card">
        <div class="card-head"><div><h3>Loyalty Leaderboard</h3><p>1 point earned per ₹25 spent at POS</p></div></div>
        <table class="data-table">
          <thead><tr><th>Customer</th><th>Tier</th><th class="num">Points</th></tr></thead>
          <tbody>
            @for (c of customers(); track c.id) {
              <tr><td><strong>{{ c.name }}</strong></td><td><span class="badge badge-info">{{ c.tier }}</span></td><td class="num"><strong>{{ c.points }}</strong></td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (showModal) {
      <div class="modal-backdrop" (click)="showModal = false">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>Create POS Coupon</h3><button class="modal-close" (click)="showModal = false">×</button></div>
          <form class="form-grid" (ngSubmit)="save()">
            <label class="field">Code<input [(ngModel)]="form.code" name="code" required placeholder="DIWALI20" /></label>
            <label class="field">Type<select [(ngModel)]="form.type" name="type"><option value="percent">Percent (%)</option><option value="flat">Flat (₹)</option></select></label>
            <label class="field">Value<input type="number" [(ngModel)]="form.value" name="value" required /></label>
            <label class="field">Min Order (₹)<input type="number" [(ngModel)]="form.minOrder" name="minOrder" required /></label>
            <label class="field form-full">Max Discount (₹)<input type="number" [(ngModel)]="form.maxDiscount" name="maxDiscount" /></label>
            <div class="modal-actions form-full"><button type="submit" class="btn-primary">Publish Coupon</button></div>
          </form>
        </div>
      </div>
    }
  `
})
export class CrmComponent {
  api = inject(ErpApiService);
  coupons = signal<Coupon[]>([]);
  customers = signal<Contact[]>([]);
  showModal = false;
  form: Partial<Coupon> = { type: 'percent', value: 15, minOrder: 500, maxDiscount: 300 };

  constructor() { this.load(); }
  load() {
    this.api.getCoupons().subscribe((c) => this.coupons.set(c));
    this.api.getContacts('Customer').subscribe((c) => this.customers.set([...c].sort((a, b) => b.points - a.points)));
  }
  save() {
    this.api.createCoupon(this.form).subscribe(() => { this.showModal = false; this.load(); this.api.toast('Coupon published to POS'); });
  }
  del(code: string) { this.api.deleteCoupon(code).subscribe(() => { this.load(); this.api.toast(`Removed ${code}`); }); }
}
