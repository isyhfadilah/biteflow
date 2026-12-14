using CimolArul.Domain.Entities;
using CimolArul.Domain.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CimolArul.Infrastructure.Persistence;

public class CimolArulDbContext : DbContext, IUnitOfWork
{
    public CimolArulDbContext(DbContextOptions<CimolArulDbContext> options)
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
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CimolArulDbContext).Assembly);
    }
}
