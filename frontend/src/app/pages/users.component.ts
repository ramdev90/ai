import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../services/erp-api.service';
import { StaffUser } from '../models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="module-toolbar">
      <span class="badge badge-info">{{ rows().length }} Team Members</span>
      <button type="button" class="btn-primary btn-sm" (click)="showModal = true">+ Add User</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Outlet</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            @for (u of rows(); track u.id) {
              <tr>
                <td><strong>{{ u.name }}</strong></td>
                <td>{{ u.email }}</td>
                <td><span class="badge badge-info">{{ u.role }}</span></td>
                <td>{{ outletName(u.outletId) }}</td>
                <td><span class="badge" [ngClass]="u.status === 'Active' ? 'badge-success' : 'badge-neutral'">{{ u.status }}</span></td>
                <td><button type="button" class="btn-outline btn-xs" (click)="toggle(u.id)">{{ u.status === 'Active' ? 'Deactivate' : 'Activate' }}</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (showModal) {
      <div class="modal-backdrop" (click)="showModal = false">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>Add Staff User</h3><button class="modal-close" (click)="showModal = false">×</button></div>
          <form class="form-grid" (ngSubmit)="save()">
            <label class="field form-full">Full Name<input [(ngModel)]="form.name" name="name" required /></label>
            <label class="field form-full">Email<input type="email" [(ngModel)]="form.email" name="email" required /></label>
            <label class="field">Role<select [(ngModel)]="form.role" name="role"><option>Store Manager</option><option>Cashier</option><option>Accountant</option><option>Production Head</option><option>Admin</option></select></label>
            <label class="field">Outlet<select [(ngModel)]="form.outletId" name="outletId">@for (o of api.outlets(); track o.id) { <option [value]="o.id">{{ o.name }}</option> }</select></label>
            <div class="modal-actions form-full"><button type="submit" class="btn-primary">Create User</button></div>
          </form>
        </div>
      </div>
    }
  `
})
export class UsersComponent {
  api = inject(ErpApiService);
  rows = signal<StaffUser[]>([]);
  showModal = false;
  form: Partial<StaffUser> = { role: 'Cashier', outletId: 'OUT-1' };

  constructor() { this.load(); }
  load() { this.api.getUsers().subscribe((r) => this.rows.set(r)); }
  outletName(id: string) { return this.api.outlets().find((o) => o.id === id)?.name || id; }
  toggle(id: string) { this.api.toggleUser(id).subscribe(() => { this.load(); this.api.toast('User status updated'); }); }
  save() { this.api.createUser(this.form).subscribe(() => { this.showModal = false; this.form = { role: 'Cashier', outletId: 'OUT-1' }; this.load(); this.api.toast('User added'); }); }
}
