using BiteFlow.API.Middleware;
using BiteFlow.Application;
using BiteFlow.Infrastructure;
using BiteFlow.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Siap untuk integrasi Frontend (StaffWeb, OwnerWeb, React, Mobile, dll.)
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// Clean DDD Layer Registration
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

var app = builder.Build();

app.UseMiddleware<ExceptionHandlingMiddleware>();

// Pastikan tabel & data awal (akun, porsi, stok awal) otomatis terbuat di Dev maupun Production
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<BiteFlowDbContext>();
    await DbSeeder.SeedAsync(dbContext);
}

app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("FrontendPolicy");
app.UseAuthorization();
app.MapGet("/health", () => Results.Ok(new { status = "ok", service = "BiteFlow.API" }));
app.MapControllers();

app.Run();
