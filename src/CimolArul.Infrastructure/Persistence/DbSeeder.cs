using CimolArul.Application.Services;
using CimolArul.Domain.Entities;
using CimolArul.Domain.Enums;
using CimolArul.Domain.ValueObjects;
using Microsoft.EntityFrameworkCore;

namespace CimolArul.Infrastructure.Persistence;

/// <summary>
/// Data awal akun internal (FR-01) serta varian menu, harga, dan stok awal (BR-03).
/// </summary>
public static class DbSeeder
{
    public static async Task SeedAsync(CimolArulDbContext dbContext)
    {
        await dbContext.Database.EnsureCreatedAsync();

        if (!await dbContext.UserAccounts.AnyAsync())
        {
            dbContext.UserAccounts.AddRange(
                new UserAccount("karyawan", AuthService.HashPassword("karyawan123"), "Karyawan Cimol Aa Arul", UserRole.Karyawan),
                new UserAccount("owner", AuthService.HashPassword("owner123"), "Aa Arul (Owner)", UserRole.Owner)
            );
        }

        if (!await dbContext.MenuVariants.AnyAsync())
        {
            dbContext.MenuVariants.AddRange(
                new MenuVariant("Cimol Original Gurih", new Money(10000m), 50, "Cimol kopong renyah dengan bumbu asin gurih."),
                new MenuVariant("Cimol Bojot Pedas Daun Jeruk", new Money(12000m), 50, "Cimol hangat dibalur minyak bawang pedas dan daun jeruk."),
                new MenuVariant("Cimol Balado Manis Pedas", new Money(12000m), 40, "Cimol dengan taburan bumbu balado pedas manis."),
                new MenuVariant("Cimol Keju Lumer", new Money(15000m), 30, "Cimol isi keju mozzarella lumer di dalam."),
                new MenuVariant("Cimol BBQ", new Money(12000m), 40, "Cimol renyah dengan bumbu barbeque.")
            );
        }

        await dbContext.SaveChangesAsync();
    }
}
