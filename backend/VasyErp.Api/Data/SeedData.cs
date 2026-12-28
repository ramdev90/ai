using VasyErp.Api.Models;

namespace VasyErp.Api.Data;

public static class SeedData
{
    public static void Initialize(AppDbContext db, bool forceReset = false)
    {
        if (forceReset)
        {
            db.Database.EnsureDeleted();
        }
        db.Database.EnsureCreated();

        if (db.Items.Any()) return;

        db.Outlets.AddRange(
            new Outlet { Id = "OUT-1", Name = "Koramangala Flagship", City = "Bengaluru", Type = "Retail Store", Manager = "Ananya Rao", Status = "Active" },
            new Outlet { Id = "OUT-2", Name = "Indiranagar Store", City = "Bengaluru", Type = "Retail Store", Manager = "Vikram Menon", Status = "Active" },
            new Outlet { Id = "OUT-3", Name = "HSR Layout Outlet", City = "Bengaluru", Type = "Retail Store", Manager = "Sneha Kulkarni", Status = "Active" },
            new Outlet { Id = "OUT-4", Name = "Peenya Central Kitchen", City = "Bengaluru", Type = "Warehouse & BOM", Manager = "Rajesh Verma", Status = "Active" }
        );

        db.Users.AddRange(
            new StaffUser { Id = "USR-1", Name = "Aarav Mehta", Email = "aarav@vasy.ai", Role = "Admin", OutletId = "OUT-1", Status = "Active" },
            new StaffUser { Id = "USR-2", Name = "Ananya Rao", Email = "ananya@vasy.ai", Role = "Store Manager", OutletId = "OUT-1", Status = "Active" },
            new StaffUser { Id = "USR-3", Name = "Vikram Menon", Email = "vikram@vasy.ai", Role = "Store Manager", OutletId = "OUT-2", Status = "Active" },
            new StaffUser { Id = "USR-4", Name = "Sneha Kulkarni", Email = "sneha@vasy.ai", Role = "Cashier", OutletId = "OUT-3", Status = "Active" },
            new StaffUser { Id = "USR-5", Name = "Rajesh Verma", Email = "rajesh@vasy.ai", Role = "Production Head", OutletId = "OUT-4", Status = "Active" },
            new StaffUser { Id = "USR-6", Name = "Priya Sharma", Email = "priya@vasy.ai", Role = "Accountant", OutletId = "OUT-1", Status = "Active" }
        );

        db.Contacts.AddRange(
            new Contact { Id = "CNT-1", Type = "Customer", Name = "Rahul Sharma", Phone = "9876543210", Email = "rahul@example.com", City = "Bengaluru", Gstin = "", Points = 1240, Balance = 0, Tier = "VIP" },
            new Contact { Id = "CNT-2", Type = "Customer", Name = "ABC Retail Pvt. Ltd.", Phone = "9820112233", Email = "accounts@abcretail.in", City = "Mumbai", Gstin = "27AABCA5678K1Z2", Points = 420, Balance = 12432, Tier = "Repeat" },
            new Contact { Id = "CNT-3", Type = "Customer", Name = "Fresh Mart Superstore", Phone = "9910445566", Email = "billing@freshmart.in", City = "Pune", Gstin = "27AAFCF3344M1Z9", Points = 860, Balance = 8526, Tier = "VIP" },
            new Contact { Id = "CNT-4", Type = "Customer", Name = "Meera Nair", Phone = "9740119988", Email = "meera.n@example.com", City = "Bengaluru", Gstin = "", Points = 310, Balance = 0, Tier = "New" },
            new Contact { Id = "CNT-5", Type = "Supplier", Name = "Deccan Agro Foods", Phone = "9845001122", Email = "orders@deccanagro.in", City = "Mysuru", Gstin = "29AABCD1122P1Z8", Points = 0, Balance = 22050, Tier = "Preferred" },
            new Contact { Id = "CNT-6", Type = "Supplier", Name = "Shree Cashew & Nuts", Phone = "9822334455", Email = "sales@shreecashew.in", City = "Mangaluru", Gstin = "29AABCS9988R1Z4", Points = 0, Balance = 15540, Tier = "Preferred" },
            new Contact { Id = "CNT-7", Type = "Supplier", Name = "PureDairy Cooperative", Phone = "9880776655", Email = "supply@puredairy.in", City = "Anand", Gstin = "24AAACP4455T1Z1", Points = 0, Balance = 0, Tier = "Standard" }
        );

        db.Items.AddRange(
            new Item { Id = "ITM-101", Sku = "FNB001245", Barcode = "890172518101", Name = "Kaju Katli (500g)", Category = "Sweets", Hsn = "2106", Gst = 5, Cost = 490, Price = 800, Stock = 34, Reorder = 12, Unit = "Box", Batch = "KK-2612", Expiry = "2027-01-18", IsRaw = false, Sales90d = 142 },
            new Item { Id = "ITM-102", Sku = "FNB001246", Barcode = "890172518102", Name = "Motichoor Laddu (500g)", Category = "Sweets", Hsn = "2106", Gst = 5, Cost = 240, Price = 420, Stock = 28, Reorder = 10, Unit = "Box", Batch = "ML-2612", Expiry = "2027-01-05", IsRaw = false, Sales90d = 118 },
            new Item { Id = "ITM-103", Sku = "FNB001247", Barcode = "890172518103", Name = "Rasgulla (1kg)", Category = "Sweets", Hsn = "2106", Gst = 5, Cost = 210, Price = 360, Stock = 22, Reorder = 10, Unit = "Tin", Batch = "RG-2611", Expiry = "2027-02-15", IsRaw = false, Sales90d = 96 },
            new Item { Id = "ITM-104", Sku = "FNB001248", Barcode = "890172518104", Name = "Gulab Jamun (1kg)", Category = "Sweets", Hsn = "2106", Gst = 5, Cost = 220, Price = 380, Stock = 19, Reorder = 8, Unit = "Tin", Batch = "GJ-2611", Expiry = "2027-02-20", IsRaw = false, Sales90d = 88 },
            new Item { Id = "ITM-105", Sku = "FNB001260", Barcode = "890172518105", Name = "Namkeen Mix (500g)", Category = "Namkeen", Hsn = "2106", Gst = 12, Cost = 130, Price = 240, Stock = 46, Reorder = 15, Unit = "Pack", Batch = "NM-2610", Expiry = "2027-04-10", IsRaw = false, Sales90d = 164 },
            new Item { Id = "ITM-106", Sku = "FNB001262", Barcode = "890172518106", Name = "Cupcake Box (6 pcs)", Category = "Bakery", Hsn = "1905", Gst = 18, Cost = 190, Price = 360, Stock = 15, Reorder = 8, Unit = "Box", Batch = "CC-2612", Expiry = "2027-01-03", IsRaw = false, Sales90d = 74 },
            new Item { Id = "ITM-107", Sku = "FNB001275", Barcode = "890172518107", Name = "Fresh Orange Juice (1L)", Category = "Beverages", Hsn = "2009", Gst = 12, Cost = 68, Price = 120, Stock = 54, Reorder = 20, Unit = "Bottle", Batch = "OJ-2612", Expiry = "2027-01-25", IsRaw = false, Sales90d = 130 },
            new Item { Id = "ITM-108", Sku = "GROC00218", Barcode = "890172518108", Name = "Premium Basmati Rice (5kg)", Category = "Grocery", Hsn = "1006", Gst = 5, Cost = 420, Price = 590, Stock = 8, Reorder = 15, Unit = "Bag", Batch = "BR-2609", Expiry = "2027-09-01", IsRaw = false, Sales90d = 62 },
            new Item { Id = "ITM-109", Sku = "GROC00184", Barcode = "890172518109", Name = "Organic Toor Dal (2kg)", Category = "Grocery", Hsn = "0713", Gst = 0, Cost = 260, Price = 360, Stock = 5, Reorder = 12, Unit = "Bag", Batch = "TD-2610", Expiry = "2027-08-12", IsRaw = false, Sales90d = 41 },
            new Item { Id = "ITM-110", Sku = "GROC00209", Barcode = "890172518110", Name = "Cold Pressed Oil (1L)", Category = "Grocery", Hsn = "1508", Gst = 5, Cost = 280, Price = 395, Stock = 3, Reorder = 10, Unit = "Bottle", Batch = "CP-2610", Expiry = "2027-06-30", IsRaw = false, Sales90d = 53 },
            new Item { Id = "ITM-111", Sku = "APP000311", Barcode = "890172518111", Name = "Festive Gift Hamper (XL)", Category = "Sweets", Hsn = "2106", Gst = 18, Cost = 920, Price = 1650, Stock = 14, Reorder = 5, Unit = "Box", Batch = "FG-2608", Expiry = "2027-03-31", IsRaw = false, Sales90d = 0 },
            new Item { Id = "ITM-201", Sku = "RAW000001", Barcode = "990000000001", Name = "Raw Cashew Nuts (kg)", Category = "Raw Material", Hsn = "0801", Gst = 5, Cost = 740, Price = 740, Stock = 42, Reorder = 15, Unit = "kg", Batch = "RC-2612", Expiry = "2027-06-01", IsRaw = true, Sales90d = 0 },
            new Item { Id = "ITM-202", Sku = "RAW000002", Barcode = "990000000002", Name = "Refined Sugar (kg)", Category = "Raw Material", Hsn = "1701", Gst = 5, Cost = 44, Price = 44, Stock = 120, Reorder = 30, Unit = "kg", Batch = "RS-2612", Expiry = "2027-12-01", IsRaw = true, Sales90d = 0 },
            new Item { Id = "ITM-203", Sku = "RAW000003", Barcode = "990000000003", Name = "Pure Cow Ghee (kg)", Category = "Raw Material", Hsn = "0405", Gst = 12, Cost = 580, Price = 580, Stock = 28, Reorder = 10, Unit = "kg", Batch = "PG-2612", Expiry = "2027-05-01", IsRaw = true, Sales90d = 0 }
        );

        db.Recipes.AddRange(
            new Recipe
            {
                Id = "BOM-1",
                Name = "Kaju Katli Standard Batch",
                OutputItemId = "ITM-101",
                OutputQty = 10,
                Ingredients = new()
                {
                    new RecipeIngredient { ItemId = "ITM-201", Qty = 3.5m },
                    new RecipeIngredient { ItemId = "ITM-202", Qty = 2.0m },
                    new RecipeIngredient { ItemId = "ITM-203", Qty = 0.4m }
                }
            },
            new Recipe
            {
                Id = "BOM-2",
                Name = "Motichoor Laddu Batch",
                OutputItemId = "ITM-102",
                OutputQty = 12,
                Ingredients = new()
                {
                    new RecipeIngredient { ItemId = "ITM-202", Qty = 3.0m },
                    new RecipeIngredient { ItemId = "ITM-203", Qty = 1.5m }
                }
            }
        );

        db.ProductionRuns.AddRange(
            new ProductionRun { Id = "PRD-201", Date = "2026-12-26", RecipeId = "BOM-1", RecipeName = "Kaju Katli Standard Batch", BatchNo = "KK-2612-A", QtyProduced = 20, Wastage = 0.5m, TotalCost = 5820, OutletId = "OUT-4", Status = "Completed" },
            new ProductionRun { Id = "PRD-202", Date = "2026-12-27", RecipeId = "BOM-2", RecipeName = "Motichoor Laddu Batch", BatchNo = "ML-2612-B", QtyProduced = 12, Wastage = 0.2m, TotalCost = 1002, OutletId = "OUT-4", Status = "Completed" }
        );

        db.PurchaseOrders.AddRange(
            new PurchaseOrder
            {
                Id = "PO-2026-101", Date = "2026-12-20", SupplierId = "CNT-5", SupplierName = "Deccan Agro Foods",
                OutletId = "OUT-4", Status = "Received", Subtotal = 21000, Gst = 1050, Total = 22050,
                Lines = new() { new PurchaseLine { ItemId = "ITM-108", Name = "Premium Basmati Rice (5kg)", Qty = 50, Cost = 420, Gst = 5 } }
            },
            new PurchaseOrder
            {
                Id = "PO-2026-102", Date = "2026-12-25", SupplierId = "CNT-6", SupplierName = "Shree Cashew & Nuts",
                OutletId = "OUT-4", Status = "Ordered", Subtotal = 14800, Gst = 740, Total = 15540,
                Lines = new() { new PurchaseLine { ItemId = "ITM-201", Name = "Raw Cashew Nuts (kg)", Qty = 20, Cost = 740, Gst = 5 } }
            }
        );

        db.Invoices.AddRange(
            new Invoice
            {
                Id = "INV-1042", Date = "2026-12-27", CustomerId = "CNT-2", CustomerName = "ABC Retail Pvt. Ltd.",
                OutletId = "OUT-1", Channel = "B2B", PaymentMode = "Bank", Status = "Unpaid",
                Subtotal = 11600, Discount = 0, Gst = 832, Total = 12432,
                Lines = new()
                {
                    new InvoiceLine { ItemId = "ITM-101", Name = "Kaju Katli (500g)", Qty = 10, Price = 800, Cost = 490, Gst = 5 },
                    new InvoiceLine { ItemId = "ITM-105", Name = "Namkeen Mix (500g)", Qty = 15, Price = 240, Cost = 130, Gst = 12 }
                }
            },
            new Invoice
            {
                Id = "INV-1041", Date = "2026-12-27", CustomerId = "CNT-3", CustomerName = "Fresh Mart Superstore",
                OutletId = "OUT-2", Channel = "B2B", PaymentMode = "UPI", Status = "Unpaid",
                Subtotal = 8120, Discount = 0, Gst = 406, Total = 8526,
                Lines = new()
                {
                    new InvoiceLine { ItemId = "ITM-103", Name = "Rasgulla (1kg)", Qty = 12, Price = 360, Cost = 210, Gst = 5 },
                    new InvoiceLine { ItemId = "ITM-104", Name = "Gulab Jamun (1kg)", Qty = 10, Price = 380, Cost = 220, Gst = 5 }
                }
            },
            new Invoice
            {
                Id = "INV-1040", Date = "2026-12-27", CustomerId = "CNT-1", CustomerName = "Rahul Sharma",
                OutletId = "OUT-1", Channel = "POS", PaymentMode = "UPI", Status = "Paid",
                Subtotal = 1640, Discount = 164, Gst = 74, Total = 1550,
                Lines = new()
                {
                    new InvoiceLine { ItemId = "ITM-101", Name = "Kaju Katli (500g)", Qty = 1, Price = 800, Cost = 490, Gst = 5 },
                    new InvoiceLine { ItemId = "ITM-102", Name = "Motichoor Laddu (500g)", Qty = 2, Price = 420, Cost = 240, Gst = 5 }
                }
            },
            new Invoice
            {
                Id = "INV-1039", Date = "2026-12-26", CustomerId = "CNT-4", CustomerName = "Meera Nair",
                OutletId = "OUT-3", Channel = "POS", PaymentMode = "Card", Status = "Paid",
                Subtotal = 2160, Discount = 0, Gst = 324, Total = 2484,
                Lines = new()
                {
                    new InvoiceLine { ItemId = "ITM-106", Name = "Cupcake Box (6 pcs)", Qty = 3, Price = 360, Cost = 190, Gst = 18 },
                    new InvoiceLine { ItemId = "ITM-107", Name = "Fresh Orange Juice (1L)", Qty = 9, Price = 120, Cost = 68, Gst = 12 }
                }
            },
            new Invoice
            {
                Id = "INV-1038", Date = "2026-12-24", CustomerId = "CNT-1", CustomerName = "Rahul Sharma",
                OutletId = "OUT-1", Channel = "B2B", PaymentMode = "UPI", Status = "Paid",
                Subtotal = 9600, Discount = 0, Gst = 480, Total = 10080,
                Lines = new() { new InvoiceLine { ItemId = "ITM-101", Name = "Kaju Katli (500g)", Qty = 12, Price = 800, Cost = 490, Gst = 5 } }
            },
            new Invoice
            {
                Id = "INV-1037", Date = "2026-12-21", CustomerId = "CNT-3", CustomerName = "Fresh Mart Superstore",
                OutletId = "OUT-2", Channel = "B2B", PaymentMode = "Bank", Status = "Paid",
                Subtotal = 14400, Discount = 400, Gst = 1680, Total = 15680,
                Lines = new() { new InvoiceLine { ItemId = "ITM-105", Name = "Namkeen Mix (500g)", Qty = 60, Price = 240, Cost = 130, Gst = 12 } }
            }
        );

        db.Coupons.AddRange(
            new Coupon { Code = "FESTIVE10", Type = "percent", Value = 10, MaxDiscount = 250, MinOrder = 1000, Status = "Active", Desc = "10% off up to ₹250 on orders above ₹1,000" },
            new Coupon { Code = "SWEETS15", Type = "percent", Value = 15, MaxDiscount = 200, MinOrder = 800, Status = "Active", Desc = "15% off up to ₹200 on Sweets & Mithai" },
            new Coupon { Code = "FLAT100", Type = "flat", Value = 100, MaxDiscount = 100, MinOrder = 600, Status = "Active", Desc = "Flat ₹100 off on bills above ₹600" }
        );

        db.Expenses.AddRange(
            new Expense { Id = "EXP-1", Date = "2026-12-21", Category = "Rent & Utilities", Note = "Weekly outlet lease accrual — Koramangala", Amount = 4200, Mode = "Bank", OutletId = "OUT-1" },
            new Expense { Id = "EXP-2", Date = "2026-12-23", Category = "Payroll", Note = "Store shift wages", Amount = 6800, Mode = "Bank", OutletId = "OUT-1" },
            new Expense { Id = "EXP-3", Date = "2026-12-25", Category = "Marketing", Note = "WhatsApp festive campaign", Amount = 1850, Mode = "UPI", OutletId = "OUT-2" },
            new Expense { Id = "EXP-4", Date = "2026-12-26", Category = "Logistics", Note = "Inter-store cold chain transfer", Amount = 1200, Mode = "UPI", OutletId = "OUT-4" }
        );

        db.StockLogs.AddRange(
            new StockLog { Ts = "2026-12-27 11:20", Item = "Kaju Katli (500g)", Delta = -1, Reason = "POS Sale INV-1040" },
            new StockLog { Ts = "2026-12-27 09:45", Item = "Motichoor Laddu (500g)", Delta = 12, Reason = "Production Batch ML-2612-B" },
            new StockLog { Ts = "2026-12-26 16:10", Item = "Kaju Katli (500g)", Delta = 20, Reason = "Production Batch KK-2612-A" }
        );

        db.SaveChanges();
    }
}
