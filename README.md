# Vasy ERP — Full-Stack Angular 18 + .NET 8

A full-stack clone of **Vasy ERP** featuring **13 connected ERP modules**, **vina AI**, **BOM Production**, **Point of Sale**, and **GST Reconciliation**, powered by **.NET 8 Web API + EF Core SQLite** and **Angular 18** standalone components.

## Structure

- `backend/VasyErp.Api/` — **.NET 8 Web API** (`net8.0`), **EF Core 8 + SQLite** (`vasyerp.db`), Swagger UI at `/swagger`.
- `frontend/` — **Angular 18** standalone SPA (`@angular/core@18`, Signals, Router, HttpClient), proxied via `proxy.conf.json` to `http://127.0.0.1:5080`.
- `index.html`, `styles.css`, `app.js`, `assets/` — Static `vasy.ai` marketing landing page clone.

## Run Locally

### 1. Start .NET 8 Backend (`http://localhost:5080`)
```bash
cd backend/VasyErp.Api
dotnet run --urls http://127.0.0.1:5080
```
- Swagger API Docs: `http://localhost:5080/swagger`
- SQLite DB (`vasyerp.db`) is created and seeded automatically on first boot.

### 2. Start Angular 18 Frontend (`http://localhost:4200`)
```bash
cd frontend
npm install
npx ng serve --proxy-config proxy.conf.json --host 127.0.0.1 --port 4200
```

## Implemented Modules

Dashboard · vina AI · Contacts · Users & Roles · Locations / Outlet · Items & Inventory (Stock + Audit Log + Barcode Labels) · Production (BOM Recipes & Batch Runs) · Purchase Orders (GRN) · Sales & GST Invoices (Printable) · Point of Sale (`F3`/`F4`/`F5`/`F12` + Coupons + Loyalty) · CRM & Loyalty · Accounting & GST (P&L + Expenses + Reconciled GSTR Slabs) · Reports & CSV Export
