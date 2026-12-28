using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VasyErp.Api.Data;
using VasyErp.Api.Models;
using VasyErp.Api.Services;

namespace VasyErp.Api.Controllers;

static class ErpIds
{
    public static string Next(string prefix) =>
        $"{prefix}-{DateTime.UtcNow.Ticks.ToString()[^5..]}-{Random.Shared.Next(10, 99)}";
    public static string Today => DateTime.UtcNow.ToString("yyyy-MM-dd");
    public static string NowTs => DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm");
}

[ApiController, Route("api/dashboard")]
public class DashboardController(ErpAnalyticsService analytics, AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] string outletId = "all")
    {
        var metrics = await analytics.ComputeMetricsAsync(outletId);
        var recent = await db.Invoices.Include(i => i.Lines).OrderByDescending(i => i.Date).ThenByDescending(i => i.Id).Take(6).ToListAsync();
        var lowStock = (await db.Items.Where(i => i.Stock <= i.Reorder).ToListAsync())
            .OrderBy(i => i.Stock).ToList();
        return Ok(new { metrics, recentInvoices = recent, lowStock });
    }
}

[ApiController, Route("api/vina")]
public class VinaController(ErpAnalyticsService analytics) : ControllerBase
{
    [HttpPost("ask")]
    public async Task<ActionResult<VinaResponseDto>> Ask([FromBody] VinaQueryDto dto) =>
        Ok(await analytics.AskVinaAsync(dto.Query));
}

[ApiController, Route("api/outlets")]
public class OutletsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var outlets = await db.Outlets.ToListAsync();
        var invoices = await db.Invoices.ToListAsync();
        var result = outlets.Select(o => new
        {
            o.Id, o.Name, o.City, o.Type, o.Manager, o.Status,
            Sales = invoices.Where(i => i.OutletId == o.Id).Sum(i => i.Total),
            Orders = invoices.Count(i => i.OutletId == o.Id)
        });
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Outlet outlet)
    {
        outlet.Id = ErpIds.Next("OUT");
        outlet.Status = string.IsNullOrWhiteSpace(outlet.Status) ? "Active" : outlet.Status;
        db.Outlets.Add(outlet);
        await db.SaveChangesAsync();
        return Ok(outlet);
    }
}

[ApiController, Route("api/users")]
public class UsersController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await db.Users.ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] StaffUser user)
    {
        user.Id = ErpIds.Next("USR");
        user.Status = "Active";
        db.Users.Add(user);
        await db.SaveChangesAsync();
        return Ok(user);
    }

    [HttpPatch("{id}/toggle")]
    public async Task<IActionResult> Toggle(string id)
    {
        var u = await db.Users.FindAsync(id);
        if (u == null) return NotFound();
        u.Status = u.Status == "Active" ? "Inactive" : "Active";
        await db.SaveChangesAsync();
        return Ok(u);
    }
}

[ApiController, Route("api/contacts")]
public class ContactsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? type, [FromQuery] string? search)
    {
        var q = db.Contacts.AsQueryable();
        if (!string.IsNullOrWhiteSpace(type) && type != "All")
            q = q.Where(c => c.Type == type);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            q = q.Where(c => c.Name.ToLower().Contains(s) || c.Phone.Contains(s) || c.City.ToLower().Contains(s));
        }
        return Ok(await q.ToListAsync());
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Contact c)
    {
        c.Id = ErpIds.Next("CNT");
        db.Contacts.Add(c);
        await db.SaveChangesAsync();
        return Ok(c);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] Contact dto)
    {
        var c = await db.Contacts.FindAsync(id);
        if (c == null) return NotFound();
        c.Type = dto.Type; c.Name = dto.Name; c.Phone = dto.Phone; c.Email = dto.Email;
        c.City = dto.City; c.Gstin = dto.Gstin; c.Tier = dto.Tier;
        c.Balance = dto.Balance; c.Points = dto.Points;
        await db.SaveChangesAsync();
        return Ok(c);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var c = await db.Contacts.FindAsync(id);
        if (c == null) return NotFound();
        db.Contacts.Remove(c);
        await db.SaveChangesAsync();
        return NoContent();
    }
}

[ApiController, Route("api/items")]
public class ItemsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? category, [FromQuery] string? search, [FromQuery] bool? sellableOnly)
    {
        var q = db.Items.AsQueryable();
        if (sellableOnly == true) q = q.Where(i => !i.IsRaw);
        if (!string.IsNullOrWhiteSpace(category) && category != "All") q = q.Where(i => i.Category == category);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            q = q.Where(i => i.Name.ToLower().Contains(s) || i.Sku.ToLower().Contains(s) || i.Barcode.Contains(s));
        }
        return Ok(await q.OrderBy(i => i.Name).ToListAsync());
    }

    [HttpGet("stock-logs")]
    public async Task<IActionResult> StockLogs() =>
        Ok(await db.StockLogs.OrderByDescending(l => l.Id).Take(50).ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Item item)
    {
        item.Id = ErpIds.Next("ITM");
        item.IsRaw = item.Category == "Raw Material";
        db.Items.Add(item);
        db.StockLogs.Add(new StockLog { Ts = ErpIds.NowTs, Item = item.Name, Delta = item.Stock, Reason = "Opening Stock" });
        await db.SaveChangesAsync();
        return Ok(item);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] Item dto)
    {
        var it = await db.Items.FindAsync(id);
        if (it == null) return NotFound();
        it.Name = dto.Name; it.Sku = dto.Sku; it.Barcode = dto.Barcode; it.Category = dto.Category;
        it.Unit = dto.Unit; it.Cost = dto.Cost; it.Price = dto.Price; it.Gst = dto.Gst;
        it.Stock = dto.Stock; it.Reorder = dto.Reorder; it.Expiry = dto.Expiry;
        it.IsRaw = dto.Category == "Raw Material";
        await db.SaveChangesAsync();
        return Ok(it);
    }

    [HttpPatch("{id}/stock")]
    public async Task<IActionResult> AdjustStock(string id, [FromBody] StockAdjustDto dto)
    {
        var it = await db.Items.FindAsync(id);
        if (it == null) return NotFound();
        it.Stock = Math.Max(0, it.Stock + dto.Delta);
        db.StockLogs.Add(new StockLog { Ts = ErpIds.NowTs, Item = it.Name, Delta = dto.Delta, Reason = dto.Reason ?? "Manual Adjustment" });
        await db.SaveChangesAsync();
        return Ok(it);
    }
}

[ApiController, Route("api/production")]
public class ProductionController(AppDbContext db) : ControllerBase
{
    [HttpGet("recipes")]
    public async Task<IActionResult> Recipes() =>
        Ok(await db.Recipes.Include(r => r.Ingredients).ToListAsync());

    [HttpGet("runs")]
    public async Task<IActionResult> Runs() =>
        Ok(await db.ProductionRuns.OrderByDescending(r => r.Id).ToListAsync());

    [HttpPost("recipes/{id}/run")]
    public async Task<IActionResult> RunBatch(string id)
    {
        var recipe = await db.Recipes.Include(r => r.Ingredients).FirstOrDefaultAsync(r => r.Id == id);
        if (recipe == null) return NotFound("Recipe not found");

        decimal totalCost = 0;
        var itemsMap = new Dictionary<string, Item>();
        foreach (var ing in recipe.Ingredients)
        {
            var item = await db.Items.FindAsync(ing.ItemId);
            if (item == null || item.Stock < ing.Qty)
                return BadRequest(new { message = $"Insufficient stock for {item?.Name ?? ing.ItemId}" });
            itemsMap[ing.ItemId] = item;
            totalCost += item.Cost * ing.Qty;
        }

        foreach (var ing in recipe.Ingredients)
        {
            var item = itemsMap[ing.ItemId];
            item.Stock = Math.Round(item.Stock - ing.Qty, 2);
            db.StockLogs.Add(new StockLog { Ts = ErpIds.NowTs, Item = item.Name, Delta = -ing.Qty, Reason = $"BOM ({recipe.Name})" });
        }

        var output = await db.Items.FindAsync(recipe.OutputItemId);
        if (output != null)
        {
            output.Stock += recipe.OutputQty;
            db.StockLogs.Add(new StockLog { Ts = ErpIds.NowTs, Item = output.Name, Delta = recipe.OutputQty, Reason = $"Production ({recipe.Name})" });
        }

        var run = new ProductionRun
        {
            Id = ErpIds.Next("PRD"),
            Date = ErpIds.Today,
            RecipeId = recipe.Id,
            RecipeName = recipe.Name,
            BatchNo = $"B-{Random.Shared.Next(1000, 9999)}",
            QtyProduced = recipe.OutputQty,
            Wastage = 0.2m,
            TotalCost = Math.Round(totalCost, 0),
            OutletId = "OUT-4",
            Status = "Completed"
        };
        db.ProductionRuns.Add(run);
        await db.SaveChangesAsync();
        return Ok(run);
    }
}

[ApiController, Route("api/purchases")]
public class PurchasesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await db.PurchaseOrders.Include(p => p.Lines).OrderByDescending(p => p.Id).ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePurchaseDto dto)
    {
        var supplier = await db.Contacts.FindAsync(dto.SupplierId);
        if (supplier == null) return BadRequest(new { message = "Supplier not found" });

        var lines = new List<PurchaseLine>();
        decimal subtotal = 0, gst = 0;
        foreach (var l in dto.Lines)
        {
            var it = await db.Items.FindAsync(l.ItemId);
            if (it == null) continue;
            subtotal += it.Cost * l.Qty;
            gst += it.Cost * l.Qty * it.Gst / 100m;
            lines.Add(new PurchaseLine { ItemId = it.Id, Name = it.Name, Qty = l.Qty, Cost = it.Cost, Gst = it.Gst });
        }

        var po = new PurchaseOrder
        {
            Id = ErpIds.Next("PO"), Date = ErpIds.Today, SupplierId = supplier.Id, SupplierName = supplier.Name,
            OutletId = string.IsNullOrWhiteSpace(dto.OutletId) ? "OUT-4" : dto.OutletId,
            Status = "Draft", Subtotal = Math.Round(subtotal), Gst = Math.Round(gst), Total = Math.Round(subtotal + gst),
            Lines = lines
        };
        db.PurchaseOrders.Add(po);
        await db.SaveChangesAsync();
        return Ok(po);
    }

    [HttpPost("auto-low-stock")]
    public async Task<IActionResult> AutoPo([FromBody] AutoPoDto dto)
    {
        var supplier = await db.Contacts.FirstOrDefaultAsync(c => c.Type == "Supplier");
        if (supplier == null) return BadRequest(new { message = "No supplier found" });

        var lines = new List<PurchaseLine>();
        decimal subtotal = 0, gst = 0;
        foreach (var id in dto.ItemIds.Distinct())
        {
            var it = await db.Items.FindAsync(id);
            if (it == null) continue;
            var qty = Math.Max(10m, (it.Reorder * 2m) - it.Stock);
            subtotal += it.Cost * qty;
            gst += it.Cost * qty * it.Gst / 100m;
            lines.Add(new PurchaseLine { ItemId = it.Id, Name = it.Name, Qty = qty, Cost = it.Cost, Gst = it.Gst });
        }
        if (!lines.Any()) return BadRequest(new { message = "No valid items selected" });

        var po = new PurchaseOrder
        {
            Id = ErpIds.Next("PO"), Date = ErpIds.Today, SupplierId = supplier.Id, SupplierName = supplier.Name,
            OutletId = "OUT-4", Status = "Draft",
            Subtotal = Math.Round(subtotal), Gst = Math.Round(gst), Total = Math.Round(subtotal + gst), Lines = lines
        };
        db.PurchaseOrders.Add(po);
        await db.SaveChangesAsync();
        return Ok(po);
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] PurchaseStatusDto dto)
    {
        var po = await db.PurchaseOrders.Include(p => p.Lines).FirstOrDefaultAsync(p => p.Id == id);
        if (po == null) return NotFound();
        if (po.Status != "Received" && dto.Status == "Received")
        {
            foreach (var l in po.Lines)
            {
                var it = await db.Items.FindAsync(l.ItemId);
                if (it != null)
                {
                    it.Stock += l.Qty;
                    db.StockLogs.Add(new StockLog { Ts = ErpIds.NowTs, Item = it.Name, Delta = l.Qty, Reason = $"GRN {po.Id}" });
                }
            }
        }
        po.Status = dto.Status;
        await db.SaveChangesAsync();
        return Ok(po);
    }
}

[ApiController, Route("api/sales")]
public class SalesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status)
    {
        var q = db.Invoices.Include(i => i.Lines).AsQueryable();
        if (!string.IsNullOrWhiteSpace(status) && status != "All")
            q = q.Where(i => i.Status == status);
        return Ok(await q.OrderByDescending(i => i.Date).ThenByDescending(i => i.Id).ToListAsync());
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateInvoiceDto dto)
    {
        var customer = await db.Contacts.FindAsync(dto.CustomerId);
        var lines = new List<InvoiceLine>();
        decimal subtotal = 0, rawGst = 0;

        foreach (var l in dto.Lines)
        {
            var it = await db.Items.FindAsync(l.ItemId);
            if (it == null || l.Qty <= 0) continue;
            subtotal += it.Price * l.Qty;
            rawGst += it.Price * l.Qty * it.Gst / 100m;
            it.Stock = Math.Max(0, it.Stock - l.Qty);
            it.Sales90d += (int)Math.Round(l.Qty);
            lines.Add(new InvoiceLine { ItemId = it.Id, Name = it.Name, Qty = l.Qty, Price = it.Price, Cost = it.Cost, Gst = it.Gst });
        }
        if (!lines.Any()) return BadRequest(new { message = "Invoice needs at least one item" });

        decimal discount = dto.Discount;
        if (!string.IsNullOrWhiteSpace(dto.CouponCode))
        {
            var cpn = await db.Coupons.FindAsync(dto.CouponCode.Trim().ToUpperInvariant());
            if (cpn != null && cpn.Status == "Active" && subtotal >= cpn.MinOrder)
            {
                var cpnDisc = cpn.Type == "percent"
                    ? Math.Min(subtotal * cpn.Value / 100m, cpn.MaxDiscount)
                    : cpn.Value;
                discount += cpnDisc;
            }
        }
        if (dto.RedeemPoints && customer != null && customer.Points > 0)
        {
            var ptsDisc = Math.Min(customer.Points * 0.25m, Math.Min(200m, Math.Max(0, subtotal - discount)));
            discount += ptsDisc;
            customer.Points = Math.Max(0, customer.Points - (int)Math.Round(ptsDisc * 4));
        }
        discount = Math.Round(discount);
        var ratio = subtotal > 0 ? Math.Max(0, subtotal - discount) / subtotal : 0;
        var gst = Math.Round(rawGst * ratio);
        var total = Math.Max(0, Math.Round(subtotal - discount + gst));

        var prefix = dto.Channel == "POS" ? "POS" : "INV";
        var inv = new Invoice
        {
            Id = $"{prefix}-{Random.Shared.Next(2000, 9999)}",
            Date = ErpIds.Today,
            CustomerId = customer?.Id ?? "WALKIN",
            CustomerName = customer?.Name ?? "Walk-in Customer",
            OutletId = string.IsNullOrWhiteSpace(dto.OutletId) || dto.OutletId == "all" ? "OUT-1" : dto.OutletId,
            Channel = string.IsNullOrWhiteSpace(dto.Channel) ? "B2B" : dto.Channel,
            PaymentMode = string.IsNullOrWhiteSpace(dto.PaymentMode) ? "UPI" : dto.PaymentMode,
            Status = string.IsNullOrWhiteSpace(dto.Status) ? "Paid" : dto.Status,
            Subtotal = subtotal, Discount = discount, Gst = gst, Total = total,
            Lines = lines
        };

        if (customer != null && inv.Channel == "POS")
            customer.Points += (int)Math.Round(total / 25m);

        foreach (var l in lines)
            db.StockLogs.Add(new StockLog { Ts = ErpIds.NowTs, Item = l.Name, Delta = -l.Qty, Reason = $"{inv.Channel} {inv.Id}" });

        db.Invoices.Add(inv);
        await db.SaveChangesAsync();
        return Ok(inv);
    }

    [HttpPatch("{id}/pay")]
    public async Task<IActionResult> MarkPaid(string id)
    {
        var inv = await db.Invoices.FindAsync(id);
        if (inv == null) return NotFound();
        inv.Status = "Paid";
        await db.SaveChangesAsync();
        return Ok(inv);
    }
}

[ApiController, Route("api/coupons")]
public class CouponsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await db.Coupons.ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Coupon c)
    {
        c.Code = c.Code.Trim().ToUpperInvariant();
        c.Status = "Active";
        c.Desc = string.IsNullOrWhiteSpace(c.Desc)
            ? $"{(c.Type == "percent" ? $"{c.Value}%" : $"₹{c.Value}")} off on orders above ₹{c.MinOrder}"
            : c.Desc;
        db.Coupons.Add(c);
        await db.SaveChangesAsync();
        return Ok(c);
    }

    [HttpDelete("{code}")]
    public async Task<IActionResult> Delete(string code)
    {
        var c = await db.Coupons.FindAsync(code.ToUpperInvariant());
        if (c == null) return NotFound();
        db.Coupons.Remove(c);
        await db.SaveChangesAsync();
        return NoContent();
    }
}

[ApiController, Route("api/expenses")]
public class ExpensesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await db.Expenses.OrderByDescending(e => e.Date).ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Expense e)
    {
        e.Id = ErpIds.Next("EXP");
        e.Date = string.IsNullOrWhiteSpace(e.Date) ? ErpIds.Today : e.Date;
        e.OutletId = string.IsNullOrWhiteSpace(e.OutletId) ? "OUT-1" : e.OutletId;
        db.Expenses.Add(e);
        await db.SaveChangesAsync();
        return Ok(e);
    }
}

[ApiController, Route("api/accounting")]
public class AccountingController(ErpAnalyticsService analytics, AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetSummary()
    {
        var metrics = await analytics.ComputeMetricsAsync("all");
        var slabs = await analytics.ComputeGstSlabsAsync();
        var expenses = await db.Expenses.OrderByDescending(e => e.Date).ToListAsync();
        return Ok(new { metrics, slabs, expenses });
    }
}

[ApiController, Route("api/reports")]
public class ReportsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetReports()
    {
        var invoices = await db.Invoices.Include(i => i.Lines).ToListAsync();
        var items = await db.Items.ToDictionaryAsync(i => i.Id, i => i.Category);

        var categorySales = new Dictionary<string, decimal>();
        var skuSales = new Dictionary<string, decimal>();
        foreach (var inv in invoices)
        {
            foreach (var l in inv.Lines)
            {
                var cat = items.TryGetValue(l.ItemId, out var c) ? c : "Other";
                categorySales[cat] = categorySales.GetValueOrDefault(cat) + l.Price * l.Qty;
                skuSales[l.Name] = skuSales.GetValueOrDefault(l.Name) + l.Qty;
            }
        }

        return Ok(new
        {
            categorySales = categorySales.OrderByDescending(x => x.Value).Select(x => new { name = x.Key, total = x.Value }),
            topSkus = skuSales.OrderByDescending(x => x.Value).Take(8).Select(x => new { name = x.Key, qty = x.Value })
        });
    }
}

[ApiController, Route("api/system")]
public class SystemController(AppDbContext db) : ControllerBase
{
    [HttpPost("reset")]
    public IActionResult Reset()
    {
        SeedData.Initialize(db, forceReset: true);
        return Ok(new { message = "Database reset to default Vasy ERP seed data." });
    }

    [HttpGet("health")]
    public IActionResult Health() => Ok(new { status = "ok", engine = ".NET 8 + EF Core SQLite" });
}
