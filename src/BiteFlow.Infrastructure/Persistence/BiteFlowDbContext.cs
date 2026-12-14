using BiteFlow.Domain.Entities;
using BiteFlow.Domain.Repositories;
using Microsoft.EntityFrameworkCore;

namespace BiteFlow.Infrastructure.Persistence;

public class BiteFlowDbContext : DbContext, IUnitOfWork
{
    public BiteFlowDbContext(DbContextOptions<BiteFlowDbContext> options)
        : base(options)
    {
    }

    public DbSet<UserAccount> UserAccounts => Set<UserAccount>();
    public DbSet<CimolStock> CimolStocks => Set<CimolStock>();
    public DbSet<MenuVariant> MenuVariants => Set<MenuVariant>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<StockMovement> StockMovements => Set<StockMovement>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(BiteFlowDbContext).Assembly);
    }
}
