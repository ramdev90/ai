import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ErpApiService } from './services/erp-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="erp-shell">
      <aside class="erp-sidebar">
        <div class="sidebar-top">
          <a routerLink="/dashboard" class="brand-logo">
            <span>vasy</span><span class="brand-dot">.</span>
            <span class="brand-tag">ERP</span>
          </a>
        </div>

        <span class="stack-pill">Angular 18 + .NET 8</span>

        <div class="sidebar-outlet-card">
          <span class="outlet-dot"></span>
          <div class="outlet-meta">
            <small>ACTIVE WORKSPACE</small>
            <select [value]="api.activeOutletId()" (change)="onOutlet($event)">
              <option value="all">All Outlets ({{ api.outlets().length }})</option>
              @for (o of api.outlets(); track o.id) {
                <option [value]="o.id">{{ o.name }}</option>
              }
            </select>
          </div>
        </div>

        <div class="sidebar-scroll">
          <div class="nav-group-label">NAVIGATE</div>
          <nav class="sidebar-nav">
            <a routerLink="/dashboard" routerLinkActive="active" class="nav-item"><span>Dashboard</span></a>
            <a routerLink="/vina" routerLinkActive="active" class="nav-item nav-vina"><span>✻ vina</span><span class="ai-pill">AI</span></a>
            <a routerLink="/contacts" routerLinkActive="active" class="nav-item"><span>Contacts</span><span class="nav-badge">{{ api.contactsCount() }}</span></a>
            <a routerLink="/users" routerLinkActive="active" class="nav-item"><span>Users</span></a>
            <a routerLink="/outlets" routerLinkActive="active" class="nav-item"><span>Locations / Outlet</span></a>
            <a routerLink="/items" routerLinkActive="active" class="nav-item">
              <span>Items / Stock</span>
              @if (api.lowStockCount() > 0) {
                <span class="nav-badge badge-danger">{{ api.lowStockCount() }}</span>
              }
            </a>
            <a routerLink="/production" routerLinkActive="active" class="nav-item"><span>Production</span></a>
            <a routerLink="/purchase" routerLinkActive="active" class="nav-item"><span>Purchase</span></a>
            <a routerLink="/sales" routerLinkActive="active" class="nav-item"><span>Sales</span></a>
            <a routerLink="/pos" routerLinkActive="active" class="nav-item"><span>Point of Sale</span></a>
            <a routerLink="/crm" routerLinkActive="active" class="nav-item"><span>CRM &amp; Loyalty</span></a>
            <a routerLink="/accounting" routerLinkActive="active" class="nav-item"><span>Accounting &amp; GST</span></a>
            <a routerLink="/reports" routerLinkActive="active" class="nav-item"><span>Reports / Analytics</span></a>
          </nav>
        </div>

        <div class="sidebar-footer">
          <a href="http://localhost:5080/swagger" target="_blank" class="sidebar-foot-link">API Docs ↗</a>
          <button type="button" class="sidebar-foot-link" (click)="resetDb()">Reset DB</button>
        </div>
      </aside>

      <div class="erp-main-col">
        <header class="erp-topbar">
          <div>
            <h1 class="page-title">{{ pageTitle() }}</h1>
            <p class="page-subtitle">{{ pageSub() }}</p>
          </div>
          <div class="topbar-right">
            <a routerLink="/vina" class="btn-outline btn-sm" style="border-color:#dfeee6;background:#f2f9f5;color:#1f4d3f">✻ Ask vina</a>
            <a routerLink="/pos" class="btn-primary btn-sm">+ Open POS</a>
            <div class="user-avatar">A</div>
          </div>
        </header>

        <main class="erp-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>

    @if (api.toastMsg()) {
      <div class="toast">{{ api.toastMsg() }}</div>
    }
  `
})
export class AppComponent {
  api = inject(ErpApiService);
  private router = inject(Router);
  pageTitle = signal('Dashboard');
  pageSub = signal('Real-time overview across your business');

  constructor() {
    this.api.syncBadges();
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe(() => {
      let r = this.router.routerState.snapshot.root;
      while (r.firstChild) r = r.firstChild;
      if (r.data['title']) this.pageTitle.set(r.data['title']);
      if (r.data['sub']) this.pageSub.set(r.data['sub']);
    });
  }

  onOutlet(e: Event) {
    this.api.activeOutletId.set((e.target as HTMLSelectElement).value);
  }

  resetDb() {
    if (!confirm('Reset the SQLite database back to default Vasy ERP seed data?')) return;
    this.api.resetDemo().subscribe(() => this.api.toast('SQLite database reset to default seed data'));
  }
}
