import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard.component';
import { VinaComponent } from './pages/vina.component';
import { ContactsComponent } from './pages/contacts.component';
import { UsersComponent } from './pages/users.component';
import { OutletsComponent } from './pages/outlets.component';
import { ItemsComponent } from './pages/items.component';
import { ProductionComponent } from './pages/production.component';
import { PurchaseComponent } from './pages/purchase.component';
import { SalesComponent } from './pages/sales.component';
import { PosComponent } from './pages/pos.component';
import { CrmComponent } from './pages/crm.component';
import { AccountingComponent } from './pages/accounting.component';
import { ReportsComponent } from './pages/reports.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, data: { title: 'Dashboard', sub: 'Real-time overview across your business' } },
  { path: 'vina', component: VinaComponent, data: { title: 'vina AI', sub: 'Live intelligence over your SQLite ERP records' } },
  { path: 'contacts', component: ContactsComponent, data: { title: 'Contacts', sub: 'Customers, suppliers, GSTIN & balances' } },
  { path: 'users', component: UsersComponent, data: { title: 'Users & Roles', sub: 'Staff accounts, roles & outlet mapping' } },
  { path: 'outlets', component: OutletsComponent, data: { title: 'Locations / Outlet', sub: 'Multi-store & central warehouse control' } },
  { path: 'items', component: ItemsComponent, data: { title: 'Items & Inventory', sub: 'SKUs, barcodes, stock levels & audit trail' } },
  { path: 'production', component: ProductionComponent, data: { title: 'Production (BOM)', sub: 'Recipes, raw material consumption & batch runs' } },
  { path: 'purchase', component: PurchaseComponent, data: { title: 'Purchase Orders', sub: 'Supplier POs, GRN receiving & stock inward' } },
  { path: 'sales', component: SalesComponent, data: { title: 'Sales & Invoices', sub: 'B2B/B2C GST invoices, payments & printing' } },
  { path: 'pos', component: PosComponent, data: { title: 'Point of Sale', sub: 'Fast billing synced live with stock & CRM' } },
  { path: 'crm', component: CrmComponent, data: { title: 'CRM & Loyalty', sub: 'Customer segments, coupons & loyalty points' } },
  { path: 'accounting', component: AccountingComponent, data: { title: 'Accounting & GST', sub: 'P&L statement, expenses & GSTR summaries' } },
  { path: 'reports', component: ReportsComponent, data: { title: 'Reports / Analytics', sub: 'Category insights, top SKUs & CSV exports' } },
  { path: '**', redirectTo: 'dashboard' }
];
