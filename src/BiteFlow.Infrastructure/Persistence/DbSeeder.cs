using CimolArul.Application.Services;
using CimolArul.Domain.Entities;
using CimolArul.Domain.Enums;
using CimolArul.Domain.ValueObjects;
using Microsoft.EntityFrameworkCore;

namespace CimolArul.Infrastructure.Persistence;

/// <summary>
/// Data awal akun internal (FR-01), stok bahan adonan cimol keseluruhan (15 kg),
/// dan ukuran porsi Cimol Aa Arul (BR-03).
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

        if (!await dbContext.CimolStocks.AnyAsync())
        {
            dbContext.CimolStocks.Add(new CimolStock("Adonan Cimol Siap Goreng", 15000)); // 15 kg
        }

        if (!await dbContext.MenuVariants.AnyAsync())
        {
            dbContext.MenuVariants.AddRange(
                new MenuVariant("Cimol Kecil", new Money(5000m), 100, "Porsi ringan (±100g), bebas pilih atau mix bumbu."),
                new MenuVariant("Cimol Sedang", new Money(10000m), 200, "Porsi reguler favorit (±200g), bebas pilih atau mix bumbu."),
                new MenuVariant("Cimol Jumbo", new Money(15000m), 300, "Porsi puas buat rame-rame (±300g), bebas pilih atau mix bumbu.")
            );
        }

        await dbContext.SaveChangesAsync();
    }
}
