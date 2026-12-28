using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using VasyErp.Api.Data;
using VasyErp.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(opts =>
    {
        opts.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
        opts.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "Vasy ERP API", Version = "v1", Description = ".NET 8 + EF Core SQLite backend for Vasy ERP (Angular 18)" });
});

var connStr = builder.Configuration.GetConnectionString("Default") ?? "Data Source=vasyerp.db";
builder.Services.AddDbContext<AppDbContext>(opt => opt.UseSqlite(connStr));
builder.Services.AddScoped<ErpAnalyticsService>();

builder.Services.AddCors(opt =>
{
    opt.AddPolicy("AngularDev", p =>
        p.WithOrigins("http://localhost:4200", "http://127.0.0.1:4200")
         .AllowAnyHeader()
         .AllowAnyMethod());
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    SeedData.Initialize(db);
}

app.UseSwagger();
app.UseSwaggerUI();
app.UseCors("AngularDev");
app.MapControllers();
app.Run();
