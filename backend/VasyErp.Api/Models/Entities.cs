using System.ComponentModel.DataAnnotations;

namespace VasyErp.Api.Models;

public class Outlet
{
    [Key] public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Type { get; set; } = "Retail Store";
    public string Manager { get; set; } = string.Empty;
    public string Status { get; set; } = "Active";
}

public class StaffUser
{
    [Key] public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = "Cashier";
    public string OutletId { get; set; } = string.Empty;
    public string Status { get; set; } = "Active";
}

public class Contact
{
    [Key] public string Id { get; set; } = string.Empty;
    public string Type { get; set; } = "Customer"; // Customer | Supplier
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Gstin { get; set; } = string.Empty;
    public int Points { get; set; }
    public decimal Balance { get; set; }
    public string Tier { get; set; } = "New";
}

public class Item
{
    [Key] public string Id { get; set; } = string.Empty;
    public string Sku { get; set; } = string.Empty;
    public string Barcode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Hsn { get; set; } = "2106";
    public int Gst { get; set; } = 5;
    public decimal Cost { get; set; }
    public decimal Price { get; set; }
    public decimal Stock { get; set; }
    public decimal Reorder { get; set; } = 10;
    public string Unit { get; set; } = "Box";
    public string Batch { get; set; } = string.Empty;
    public string Expiry { get; set; } = string.Empty;
    public bool IsRaw { get; set; }
    public int Sales90d { get; set; }
}

public class StockLog
{
    [Key] public int Id { get; set; }
    public string Ts { get; set; } = string.Empty;
    public string Item { get; set; } = string.Empty;
    public decimal Delta { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public class Recipe
{
    [Key] public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string OutputItemId { get; set; } = string.Empty;
    public decimal OutputQty { get; set; }
    public List<RecipeIngredient> Ingredients { get; set; } = new();
}

public class RecipeIngredient
{
    [Key] public int Id { get; set; }
    public string RecipeId { get; set; } = string.Empty;
    public string ItemId { get; set; } = string.Empty;
    public decimal Qty { get; set; }
}

public class ProductionRun
{
    [Key] public string Id { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string RecipeId { get; set; } = string.Empty;
    public string RecipeName { get; set; } = string.Empty;
    public string BatchNo { get; set; } = string.Empty;
    public decimal QtyProduced { get; set; }
    public decimal Wastage { get; set; }
    public decimal TotalCost { get; set; }
    public string OutletId { get; set; } = "OUT-4";
    public string Status { get; set; } = "Completed";
}

public class PurchaseOrder
{
    [Key] public string Id { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string SupplierId { get; set; } = string.Empty;
    public string SupplierName { get; set; } = string.Empty;
    public string OutletId { get; set; } = "OUT-4";
    public string Status { get; set; } = "Draft"; // Draft | Ordered | Received
    public decimal Subtotal { get; set; }
    public decimal Gst { get; set; }
    public decimal Total { get; set; }
    public List<PurchaseLine> Lines { get; set; } = new();
}

public class PurchaseLine
{
    [Key] public int Id { get; set; }
    public string PurchaseOrderId { get; set; } = string.Empty;
    public string ItemId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public decimal Qty { get; set; }
    public decimal Cost { get; set; }
    public int Gst { get; set; }
}

public class Invoice
{
    [Key] public string Id { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string CustomerId { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string OutletId { get; set; } = "OUT-1";
    public string Channel { get; set; } = "B2B"; // B2B | POS
    public string PaymentMode { get; set; } = "UPI";
    public string Status { get; set; } = "Paid"; // Paid | Unpaid
    public decimal Subtotal { get; set; }
    public decimal Discount { get; set; }
    public decimal Gst { get; set; }
    public decimal Total { get; set; }
    public List<InvoiceLine> Lines { get; set; } = new();
}

public class InvoiceLine
{
    [Key] public int Id { get; set; }
    public string InvoiceId { get; set; } = string.Empty;
    public string ItemId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public decimal Qty { get; set; }
    public decimal Price { get; set; }
    public decimal Cost { get; set; }
    public int Gst { get; set; }
}

public class Coupon
{
    [Key] public string Code { get; set; } = string.Empty;
    public string Type { get; set; } = "percent"; // percent | flat
    public decimal Value { get; set; }
    public decimal MaxDiscount { get; set; }
    public decimal MinOrder { get; set; }
    public string Status { get; set; } = "Active";
    public string Desc { get; set; } = string.Empty;
}

public class Expense
{
    [Key] public string Id { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Note { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Mode { get; set; } = "Bank";
    public string OutletId { get; set; } = "OUT-1";
}
