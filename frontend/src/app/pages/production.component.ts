import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ErpApiService } from '../services/erp-api.service';
import { Item, ProductionRun, Recipe } from '../models';

@Component({
  selector: 'app-production',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="grid-2">
      <div class="card">
        <div class="card-head">
          <div><h3>Bill of Materials (Recipes)</h3><p>Atomically deducts raw materials &amp; adds finished goods in SQLite</p></div>
        </div>
        @for (r of recipes(); track r.id) {
          <div style="border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
              <div>
                <strong>{{ r.name }}</strong>
                <div style="font-size:12px;color:#5b6472">Output: {{ r.outputQty }} × {{ itemName(r.outputItemId) }}</div>
              </div>
              <button type="button" class="btn-primary btn-xs" (click)="run(r)">Run Batch</button>
            </div>
            <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">
              @for (ing of r.ingredients; track ing.itemId) {
                <span class="badge badge-neutral">{{ itemName(ing.itemId) }}: {{ ing.qty }}</span>
              }
            </div>
          </div>
        }
      </div>

      <div class="card">
        <div class="card-head"><div><h3>Production History</h3><p>Completed batches &amp; costing</p></div></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Batch</th><th>Recipe</th><th class="num">Qty</th><th class="num">Cost</th><th>Date</th></tr></thead>
            <tbody>
              @for (pr of runs(); track pr.id) {
                <tr>
                  <td class="mono"><strong>{{ pr.batchNo }}</strong></td>
                  <td>{{ pr.recipeName }}</td>
                  <td class="num">{{ pr.qtyProduced }}</td>
                  <td class="num">{{ api.inr(pr.totalCost) }}</td>
                  <td class="mono">{{ pr.date }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ProductionComponent {
  api = inject(ErpApiService);
  recipes = signal<Recipe[]>([]);
  runs = signal<ProductionRun[]>([]);
  items = signal<Item[]>([]);

  constructor() { this.load(); }
  load() {
    this.api.getRecipes().subscribe((r) => this.recipes.set(r));
    this.api.getProductionRuns().subscribe((r) => this.runs.set(r));
    this.api.getItems().subscribe((i) => this.items.set(i));
  }
  itemName(id: string) { return this.items().find((i) => i.id === id)?.name || id; }
  run(r: Recipe) {
    this.api.runBatch(r.id).subscribe({
      next: (res) => { this.api.toast(`Produced ${res.qtyProduced} via batch ${res.batchNo}!`); this.load(); },
      error: (err) => this.api.toast(err?.error?.message || 'Insufficient raw material stock')
    });
  }
}
