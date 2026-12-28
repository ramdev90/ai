import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ErpApiService } from '../services/erp-api.service';
import { DashboardMetrics, Expense, GstSlab } from '../models';

@Component({
  selector: 'app-accounting',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="sub-tabs">
      <button type="button" [class.is-active]="tab === 'overview'" (click)="tab = 'overview'">P&amp;L Overview</button>
      <button type="button" [class.is-active]="tab === 'expenses'" (click)="tab = 'expenses'">Expenses</button>
      <button type="button" [class.is-active]="tab === 'gst'" (click)="tab = 'gst'">GST Summary</button>
    </div>

    @if (metrics(); as m) {
      @if (tab === 'overview') {
        <div class="grid-4 mb-16">
          <div class="kpi-card"><div class="kpi-label">Revenue (Incl. GST)</div><div class="kpi-value">{{ api.inr(m.totalSales) }}</div></div>
          <div class="kpi-card"><div class="kpi-label">Gross Profit</div><div class="kpi-value">{{ api.inr(m.grossProfit) }}</div></div>
          <div class="kpi-card"><div class="kpi-label">Operating Expenses</div><div class="kpi-value">{{ api.inr(m.totalExpenses) }}</div></div>
          <div class="kpi-card"><div class="kpi-label">Net GST Payable</div><div class="kpi-value">{{ api.inr(m.netGstPayable) }}</div></div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Profit &amp; Loss Snapshot</h3></div>
          <table class="data-table">
            <tbody>
              <tr><td>Gross Sales Revenue</td><td class="num"><strong>{{ api.inr(m.totalSales) }}</strong></td></tr>
              <tr><td>Less: Output GST Liability</td><td class="num">- {{ api.inr(m.outputGst) }}</td></tr>
              <tr><td>Less: Cost of Goods Sold (COGS)</td><td class="num">- {{ api.inr(m.totalSales - m.outputGst - m.grossProfit) }}</td></tr>
              <tr><td><strong>Gross Profit</strong></td><td class="num"><strong>{{ api.inr(m.grossProfit) }}</strong></td></tr>
              <tr><td>Less: Operating Expenses ({{ expenses().length }} vouchers)</td><td class="num">- {{ api.inr(m.totalExpenses) }}</td></tr>
              <tr><td><strong>Net Operating Profit / Loss</strong></td><td class="num"><strong [style.color]="m.exactNet >= 0 ? '#168754' : '#d9383e'">{{ api.inr(m.exactNet) }}</strong></td></tr>
            </tbody>
          </table>
        </div>
      } @else if (tab === 'expenses') {
        <div class="module-toolbar">
          <span class="badge badge-info">Total: {{ api.inr(m.totalExpenses) }}</span>
          <button type="button" class="btn-primary btn-sm" (click)="showModal = true">+ Record Expense</button>
        </div>
        <div class="card">
          <table class="data-table">
            <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Mode</th><th class="num">Amount</th></tr></thead>
            <tbody>
              @for (e of expenses(); track e.id) {
                <tr><td class="mono">{{ e.date }}</td><td><span class="badge badge-neutral">{{ e.category }}</span></td><td>{{ e.note }}</td><td>{{ e.mode }}</td><td class="num"><strong>{{ api.inr(e.amount) }}</strong></td></tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="grid-3 mb-16">
          <div class="kpi-card"><div class="kpi-label">Output GST (GSTR-1)</div><div class="kpi-value">{{ api.inr(m.outputGst) }}</div></div>
          <div class="kpi-card"><div class="kpi-label">Input GST Credit (GSTR-2B)</div><div class="kpi-value">{{ api.inr(m.inputGst) }}</div></div>
          <div class="kpi-card"><div class="kpi-label">Net Payable (GSTR-3B)</div><div class="kpi-value">{{ api.inr(m.netGstPayable) }}</div></div>
        </div>
        <div class="card">
          <table class="data-table">
            <thead><tr><th>Tax Slab</th><th class="num">Taxable Value</th><th class="num">CGST</th><th class="num">SGST</th><th class="num">Total GST</th></tr></thead>
            <tbody>
              @for (s of slabs(); track s.slab) {
                <tr><td><strong>{{ s.slab }}% GST</strong></td><td class="num">{{ api.inr(s.taxable) }}</td><td class="num">{{ api.inr(s.cgst) }}</td><td class="num">{{ api.inr(s.sgst) }}</td><td class="num"><strong>{{ api.inr(s.totalGst) }}</strong></td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    }

    @if (showModal) {
      <div class="modal-backdrop" (click)="showModal = false">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head"><h3>Record Expense</h3><button class="modal-close" (click)="showModal = false">×</button></div>
          <form class="form-grid" (ngSubmit)="save()">
            <label class="field">Category<select [(ngModel)]="form.category" name="category"><option>Rent &amp; Utilities</option><option>Payroll</option><option>Marketing</option><option>Logistics</option><option>Maintenance</option></select></label>
            <label class="field">Mode<select [(ngModel)]="form.mode" name="mode"><option>Bank</option><option>UPI</option><option>Cash</option></select></label>
            <label class="field form-full">Description<input [(ngModel)]="form.note" name="note" required /></label>
            <label class="field">Amount (₹)<input type="number" [(ngModel)]="form.amount" name="amount" required /></label>
            <label class="field">Date<input type="date" [(ngModel)]="form.date" name="date" /></label>
            <div class="modal-actions form-full"><button type="submit" class="btn-primary">Save Expense</button></div>
          </form>
        </div>
      </div>
    }
  `
})
export class AccountingComponent {
  api = inject(ErpApiService);
  tab: 'overview' | 'expenses' | 'gst' = 'overview';
  metrics = signal<DashboardMetrics | null>(null);
  slabs = signal<GstSlab[]>([]);
  expenses = signal<Expense[]>([]);
  showModal = false;
  form: Partial<Expense> = { category: 'Rent & Utilities', mode: 'UPI', date: new Date().toISOString().slice(0, 10) };

  constructor() { this.load(); }
  load() {
    this.api.getAccounting().subscribe((res) => {
      this.metrics.set(res.metrics);
      this.slabs.set(res.slabs);
      this.expenses.set(res.expenses);
    });
  }
  save() {
    this.api.createExpense(this.form).subscribe(() => { this.showModal = false; this.load(); this.api.toast('Expense recorded'); });
  }
}
