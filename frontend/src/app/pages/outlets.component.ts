import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../services/erp-api.service';
import { Outlet } from '../models';

@Component({
  selector: 'app-outlets',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="module-toolbar">
      <span class="badge badge-info">{{ rows().length }} Active Locations</span>
      <button type="button" class="btn-primary btn-sm" (click)="showModal = true">+ Add Outlet / Warehouse</button>
    </div>
    <div class="grid-2">
      @for (o of rows(); track o.id) {
        <div class="card">
          <div class="card-head">
            <div><h3>{{ o.name }}</h3><p>{{ o.type }} · {{ o.city }}</p></div>
            <span class="badge badge-success">{{ o.status }}</span>
          </div>
          <div class="grid-2">
            <div><small style="color:#8a93a1">Manager</small><div style="font-weight:600">{{ o.manager }}</div></div>
            <div><small style="color:#8a93a1">Total Sales</small><div style="font-weight:800;font-size:18px;color:#0f6d99">{{ api.inr(o.sales) }} <small style="color:#8a93a1;font-weight:500">({{ o.orders || 0 }})</small></div></div>
          </div>
        </div>
      }
    </div>

    @if (showModal) {
      <div class="modal-backdrop" (click)="showModal = false">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>Add Location</h3><button class="modal-close" (click)="showModal = false">×</button></div>
          <form class="form-grid" (ngSubmit)="save()">
            <label class="field form-full">Outlet Name<input [(ngModel)]="form.name" name="name" required /></label>
            <label class="field">City<input [(ngModel)]="form.city" name="city" required /></label>
            <label class="field">Type<select [(ngModel)]="form.type" name="type"><option>Retail Store</option><option>Warehouse &amp; BOM</option><option>Franchise</option></select></label>
            <label class="field form-full">Manager<input [(ngModel)]="form.manager" name="manager" required /></label>
            <div class="modal-actions form-full"><button type="submit" class="btn-primary">Create Location</button></div>
          </form>
        </div>
      </div>
    }
  `
})
export class OutletsComponent {
  api = inject(ErpApiService);
  rows = signal<Outlet[]>([]);
  showModal = false;
  form: Partial<Outlet> = { city: 'Bengaluru', type: 'Retail Store' };

  constructor() { this.load(); }
  load() { this.api.getOutlets().subscribe((r) => this.rows.set(r)); }
  save() { this.api.createOutlet(this.form).subscribe(() => { this.showModal = false; this.load(); this.api.toast('Outlet created'); }); }
}
