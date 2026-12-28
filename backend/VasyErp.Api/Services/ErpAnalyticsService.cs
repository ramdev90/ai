using Microsoft.EntityFrameworkCore;
using VasyErp.Api.Data;
using VasyErp.Api.Models;

namespace VasyErp.Api.Services;

public class ErpAnalyticsService
{
    private readonly AppDbContext _db;

    public ErpAnalyticsService(AppDbContext db) => _db = db;

    public async Task<DashboardMetricsDto> ComputeMetricsAsync(string outletId = "all")
    {
        var allInvoices = await _db.Invoices.Include(i => i.Lines).ToListAsync();
        var allExpenses = await _db.Expenses.ToListAsync();
        var items = await _db.Items.ToListAsync();
        var purchases = await _db.PurchaseOrders.ToListAsync();
        var outlets = await _db.Outlets.ToListAsync();

        var invoices = outletId == "all" ? allInvoices : allInvoices.Where(i => i.OutletId == outletId).ToList();
        var expenses = outletId == "all" ? allExpenses : allExpenses.Where(e => e.OutletId == outletId).ToList();

        var totalSales = invoices.Sum(i => i.Total);
        var outputGst = invoices.Sum(i => i.Gst);
        var cogs = invoices.Sum(i => i.Lines.Sum(l => l.Cost * l.Qty));
        var receivables = invoices.Where(i => i.Status != "Paid").Sum(i => i.Total);
        var unpaidCount = invoices.Count(i => i.Status != "Paid");
        var inputGst = purchases.Sum(p => p.Gst);
        var totalExpenses = expenses.Sum(e => e.Amount);
        var inventoryValue = items.Sum(i => i.Cost * Math.Max(0, i.Stock));
        var grossProfit = totalSales - outputGst - cogs;
        var exactNet = grossProfit - totalExpenses;
        var lowStockCount = items.Count(i => i.Stock <= i.Reorder);

        var stockScore = Math.Max(0, 300 - lowStockCount * 28);
        var marginScore = totalSales > 0 ? Math.Min(300, (int)Math.Round((Math.Max(0, grossProfit) / totalSales) * 650m)) : 180;
        var collectionScore = totalSales > 0 ? Math.Min(300, (int)Math.Round(((totalSales - receivables) / totalSales) * 300m)) : 200;
        var bhiScore = Math.Max(420, Math.Min(890, stockScore + marginScore + collectionScore));
        var bhiPct = (int)Math.Round(bhiScore / 900.0 * 100.0);
        var bhiLabel = bhiPct >= 78 ? "Healthy" : bhiPct >= 58 ? "Moderate" : "Attention";

        var outletSales = outlets
            .Where(o => o.Type == "Retail Store")
            .Select(o =>
            {
                var oInv = allInvoices.Where(i => i.OutletId == o.Id).ToList();
                return new OutletSalesDto(o.Id, o.Name, oInv.Sum(i => i.Total), oInv.Count);
            })
            .OrderByDescending(x => x.Total)
            .ToList();

        return new DashboardMetricsDto(
            totalSales, invoices.Count, inventoryValue, grossProfit, totalExpenses, exactNet,
            outputGst, inputGst, Math.Max(0, outputGst - inputGst), receivables, lowStockCount,
            unpaidCount, bhiScore, bhiPct, bhiLabel, outletSales
        );
    }

    public async Task<List<GstSlabDto>> ComputeGstSlabsAsync()
    {
        var invoices = await _db.Invoices.Include(i => i.Lines).ToListAsync();
        var slabs = new[] { 0, 5, 12, 18 };
        var result = new List<GstSlabDto>();

        foreach (var slab in slabs)
        {
            decimal taxable = 0;
            foreach (var inv in invoices)
            {
                var ratio = inv.Subtotal > 0 ? Math.Max(0, inv.Subtotal - inv.Discount) / inv.Subtotal : 0;
                foreach (var l in inv.Lines.Where(x => x.Gst == slab))
                {
                    taxable += l.Price * l.Qty * ratio;
                }
            }
            taxable = Math.Round(taxable, 0);
            var totalGst = Math.Round(taxable * slab / 100m, 0);
            result.Add(new GstSlabDto(slab, taxable, totalGst / 2m, totalGst / 2m, totalGst));
        }
        return result;
    }

    public async Task<VinaResponseDto> AskVinaAsync(string query)
    {
        var q = (query ?? string.Empty).Trim().ToLowerInvariant();
        var m = await ComputeMetricsAsync("all");

        if (q.Contains("restock") || q.Contains("low stock") || (q.Contains("stock") && q.Contains("kitna")))
        {
            var low = (await _db.Items.Where(i => i.Stock <= i.Reorder).ToListAsync())
                .OrderBy(i => i.Stock).ToList();
            if (!low.Any())
                return new VinaResponseDto($"All SKUs are healthy! Total inventory value is ₹{m.InventoryValue:N0}.", "SOURCE · INVENTORY MASTER · LIVE", "text");
            return new VinaResponseDto(
                $"These {low.Count} items are at or below their reorder level right now:",
                $"SOURCE · INVENTORY MASTER · {await _db.Items.CountAsync()} SKUS · LIVE",
                "restock",
                low.Select(i => new VinaRowDto(i.Name, i.Sku, $"{i.Stock} left", true)).ToList(),
                low.Select(i => i.Id).ToList()
            );
        }

        if (q.Contains("outlet") || q.Contains("best") || q.Contains("performing") || q.Contains("store"))
        {
            var top = m.OutletSales.FirstOrDefault();
            return new VinaResponseDto(
                top != null
                    ? $"{top.Name} is your best-performing outlet with ₹{top.Total:N0} in sales ({top.Orders} invoices):"
                    : "No outlet sales recorded yet.",
                $"SOURCE · SALES & POS · {m.OutletSales.Count} OUTLETS · LIVE",
                "bars",
                m.OutletSales.Select(o => new VinaRowDto(o.Name, $"{o.Orders} orders", $"₹{o.Total:N0}")).ToList()
            );
        }

        if (q.Contains("gst") || q.Contains("tax"))
        {
            return new VinaResponseDto(
                "Live GST summary across your SQLite invoices and purchase orders:",
                "SOURCE · GST ENGINE · LIVE",
                "table",
                new()
                {
                    new("Output GST (GSTR-1)", "Sales", $"₹{m.OutputGst:N0}"),
                    new("Input GST Credit (GSTR-2B)", "Purchases", $"₹{m.InputGst:N0}"),
                    new("Net GST Payable (GSTR-3B)", "Due", $"₹{m.NetGstPayable:N0}", true)
                }
            );
        }

        if (q.Contains("expense") || q.Contains("kharch"))
        {
            var expenses = await _db.Expenses.ToListAsync();
            var rows = expenses.GroupBy(e => e.Category)
                .Select(g => new VinaRowDto(g.Key, $"{g.Count()} voucher(s)", $"₹{g.Sum(x => x.Amount):N0}"))
                .ToList();
            return new VinaResponseDto(
                $"Total operating expenses are ₹{m.TotalExpenses:N0} across {expenses.Count} entries:",
                "SOURCE · ACCOUNTING LEDGER · LIVE",
                "table",
                rows
            );
        }

        if (q.Contains("unpaid") || q.Contains("receivable") || q.Contains("due") || q.Contains("pending"))
        {
            var unpaid = await _db.Invoices.Where(i => i.Status != "Paid").ToListAsync();
            if (!unpaid.Any())
                return new VinaResponseDto("All invoices are paid in full!", "SOURCE · ACCOUNTS RECEIVABLE · LIVE", "text");
            return new VinaResponseDto(
                $"You have {unpaid.Count} unpaid invoice(s) totaling ₹{m.Receivables:N0}:",
                "SOURCE · ACCOUNTS RECEIVABLE · LIVE",
                "table",
                unpaid.Select(i => new VinaRowDto(i.CustomerName, i.Id, $"₹{i.Total:N0}", true)).ToList()
            );
        }

        if (q.Contains("slow") || q.Contains("90") || q.Contains("dead"))
        {
            var slow = await _db.Items.Where(i => !i.IsRaw && i.Stock > 0 && i.Sales90d == 0).ToListAsync();
            if (!slow.Any())
                return new VinaResponseDto("No slow-moving SKUs detected right now.", "SOURCE · INVENTORY AGING · LIVE", "text");
            return new VinaResponseDto(
                $"Found {slow.Count} slow-moving SKU(s) with zero sales in 90 days:",
                "SOURCE · INVENTORY AGING · LIVE",
                "table",
                slow.Select(i => new VinaRowDto(i.Name, $"{i.Stock} units", $"₹{i.Cost * i.Stock:N0}")).ToList()
            );
        }

        if (q.Contains("employee") || q.Contains("staff") || q.Contains("user"))
        {
            var users = await _db.Users.ToListAsync();
            var breakdown = string.Join(", ", users.GroupBy(u => u.Role).Select(g => $"{g.Key} ({g.Count()})"));
            return new VinaResponseDto(
                $"You have {users.Count} team members across {await _db.Outlets.CountAsync()} locations: {breakdown}.",
                "SOURCE · USERS DIRECTORY · LIVE",
                "text"
            );
        }

        return new VinaResponseDto(
            $"Live snapshot from SQLite: ₹{m.TotalSales:N0} sales across {m.TotalOrders} invoices, ₹{m.GrossProfit:N0} gross profit, ₹{m.ExactNet:N0} net profit, and BHI {m.BhiPct}% ({m.BhiLabel}). Try asking about restocks, top outlets, GST payable, expenses, slow-moving SKUs, or receivables!",
            "SOURCE · VINA .NET 8 ENGINE · LIVE",
            "text"
        );
    }
}
