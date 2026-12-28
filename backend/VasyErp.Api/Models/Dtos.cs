namespace VasyErp.Api.Models;

public record StockAdjustDto(decimal Delta, string? Reason);
public record PurchaseStatusDto(string Status);
public record CreatePurchaseDto(string SupplierId, string OutletId, List<CreatePurchaseLineDto> Lines);
public record CreatePurchaseLineDto(string ItemId, decimal Qty);
public record AutoPoDto(List<string> ItemIds);

public record CreateInvoiceDto(
    string CustomerId,
    string OutletId,
    string Channel,
    string PaymentMode,
    string Status,
    decimal Discount,
    string? CouponCode,
    bool RedeemPoints,
    List<CreateInvoiceLineDto> Lines
);
public record CreateInvoiceLineDto(string ItemId, decimal Qty);

public record VinaQueryDto(string Query);

public record DashboardMetricsDto(
    decimal TotalSales,
    int TotalOrders,
    decimal InventoryValue,
    decimal GrossProfit,
    decimal TotalExpenses,
    decimal ExactNet,
    decimal OutputGst,
    decimal InputGst,
    decimal NetGstPayable,
    decimal Receivables,
    int LowStockCount,
    int UnpaidCount,
    int BhiScore,
    int BhiPct,
    string BhiLabel,
    List<OutletSalesDto> OutletSales
);

public record OutletSalesDto(string OutletId, string Name, decimal Total, int Orders);
public record GstSlabDto(int Slab, decimal Taxable, decimal Cgst, decimal Sgst, decimal TotalGst);
public record VinaResponseDto(string Reply, string Citation, string Kind, List<VinaRowDto>? Rows = null, List<string>? PoItemIds = null);
public record VinaRowDto(string Label, string Meta, string Value, bool Highlight = false);
