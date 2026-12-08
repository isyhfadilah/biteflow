using CimolArul.Domain.Common;
using CimolArul.Domain.ValueObjects;

namespace CimolArul.Domain.Entities;

/// <summary>
/// Data awal ukuran porsi Cimol Aa Arul (Kecil, Sedang, Jumbo).
/// BR-03: Nama porsi, harga, dan takaran adonan berasal dari data awal dan tidak diubah lewat aplikasi.
/// </summary>
public class MenuVariant : AggregateRoot
{
    public string Name { get; private set; } = null!;
    public string? Description { get; private set; }
    public Money Price { get; private set; } = null!;
    public int DoughGramsPerPortion { get; private set; }

    private MenuVariant() { } // For ORM materialization

    public MenuVariant(string name, Money price, int doughGramsPerPortion, string? description = null)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new DomainException("Nama porsi wajib diisi.");
        if (price is null || price.Amount <= 0)
            throw new DomainException("Harga porsi harus lebih dari 0.");
        if (doughGramsPerPortion <= 0)
            throw new DomainException("Takaran adonan per porsi harus lebih dari 0 gram.");

        Name = name.Trim();
        Price = price;
        DoughGramsPerPortion = doughGramsPerPortion;
        Description = description?.Trim();
    }
}
