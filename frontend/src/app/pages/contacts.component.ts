import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../services/erp-api.service';
import { Contact } from '../models';

@Component({
  selector: 'app-contacts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="module-toolbar">
      <div class="toolbar-filters">
        <div class="seg-toggle">
          @for (t of ['All', 'Customer', 'Supplier']; track t) {
            <button type="button" [class.is-active]="filter === t" (click)="filter = t; load()">{{ t }}</button>
          }
        </div>
        <input class="input-ctrl" [(ngModel)]="search" (ngModelChange)="load()" placeholder="Search name, phone, city…" />
      </div>
      <div class="actions-cell">
        <button type="button" class="btn-outline btn-sm" (click)="api.exportCsv('vasy-contacts.csv', rows())">Export CSV</button>
        <button type="button" class="btn-primary btn-sm" (click)="openForm()">+ Add Contact</button>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Name</th><th>Type</th><th>Phone</th><th>City</th><th>GSTIN</th><th class="num">Points</th><th class="num">Balance</th><th>Actions</th></tr></thead>
          <tbody>
            @for (c of rows(); track c.id) {
              <tr>
                <td><strong>{{ c.name }}</strong><div style="font-size:11.5px;color:#8a93a1">{{ c.email }}</div></td>
                <td><span class="badge" [ngClass]="c.type === 'Customer' ? 'badge-info' : 'badge-neutral'">{{ c.type }}</span></td>
                <td class="mono">{{ c.phone }}</td>
                <td>{{ c.city }}</td>
                <td class="mono">{{ c.gstin || '—' }}</td>
                <td class="num">{{ c.points }}</td>
                <td class="num"><strong>{{ api.inr(c.balance) }}</strong></td>
                <td class="actions-cell">
                  <button type="button" class="btn-outline btn-xs" (click)="openForm(c)">Edit</button>
                  <button type="button" class="btn-danger-ghost" (click)="remove(c.id)">Delete</button>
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
          <div class="modal-head"><h3>{{ form.id ? 'Edit Contact' : 'New Contact' }}</h3><button class="modal-close" (click)="showModal = false">×</button></div>
          <form class="form-grid" (ngSubmit)="save()">
            <label class="field">Type<select [(ngModel)]="form.type" name="type"><option>Customer</option><option>Supplier</option></select></label>
            <label class="field">Tier<select [(ngModel)]="form.tier" name="tier"><option>New</option><option>Repeat</option><option>VIP</option><option>Preferred</option></select></label>
            <label class="field form-full">Full / Business Name<input [(ngModel)]="form.name" name="name" required /></label>
            <label class="field">Phone<input [(ngModel)]="form.phone" name="phone" required /></label>
            <label class="field">Email<input [(ngModel)]="form.email" name="email" /></label>
            <label class="field">City<input [(ngModel)]="form.city" name="city" /></label>
            <label class="field">GSTIN<input [(ngModel)]="form.gstin" name="gstin" /></label>
            <label class="field">Balance (₹)<input type="number" [(ngModel)]="form.balance" name="balance" /></label>
            <label class="field">Points<input type="number" [(ngModel)]="form.points" name="points" /></label>
            <div class="modal-actions form-full">
              <button type="button" class="btn-outline" (click)="showModal = false">Cancel</button>
              <button type="submit" class="btn-primary">Save</button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class ContactsComponent {
  api = inject(ErpApiService);
  rows = signal<Contact[]>([]);
  filter = 'All';
  search = '';
  showModal = false;
  form: Partial<Contact> = {};

  constructor() { this.load(); }

  load() { this.api.getContacts(this.filter, this.search).subscribe((r) => this.rows.set(r)); }
  openForm(c?: Contact) {
    this.form = c ? { ...c } : { type: 'Customer', tier: 'New', city: 'Bengaluru', balance: 0, points: 0 };
    this.showModal = true;
  }
  save() {
    const req = this.form.id ? this.api.updateContact(this.form.id, this.form) : this.api.createContact(this.form);
    req.subscribe(() => { this.showModal = false; this.load(); this.api.toast('Contact saved'); });
  }
  remove(id: string) { this.api.deleteContact(id).subscribe(() => { this.load(); this.api.toast('Contact deleted'); }); }
}
