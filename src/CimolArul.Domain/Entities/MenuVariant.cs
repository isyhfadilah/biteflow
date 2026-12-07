using CimolArul.Domain.Common;
using CimolArul.Domain.Enums;
using CimolArul.Domain.ValueObjects;

namespace CimolArul.Domain.Entities;

/// <summary>
/// Bounded Context Persediaan: Varian menu Cimol Aa Arul.
/// BR-03: Nama varian dan harga berasal dari data awal dan tidak diubah lewat aplikasi.
/// BR-05: Stok tidak boleh menjadi negatif.
/// </summary>
public class MenuVariant : AggregateRoot
{
    public string Name { get; private set; } = null!;
    public string? Description { get; private set; }
    public Money Price { get; private set; } = null!;
    public int StockQuantity { get; private set; }
    public bool IsAvailable => StockQuantity > 0;

    private MenuVariant() { } // For ORM materialization

    public MenuVariant(string name, Money price, int initialStock, string? description = null)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new DomainException("Nama varian wajib diisi.");
        if (price is null || price.Amount <= 0)
            throw new DomainException("Harga varian harus lebih dari 0.");
        if (initialStock < 0)
            throw new DomainException("Stok awal tidak boleh negatif.");

        Name = name.Trim();
        Price = price;
        StockQuantity = initialStock;
        Description = description?.Trim();
    }

    public StockMovement ReduceStock(int quantity, string recordedBy, string? note = null)
    {
        if (quantity <= 0)
            throw new DomainException("Jumlah pengurangan stok harus lebih dari 0.");
        if (quantity > StockQuantity)
            throw new DomainException($"Stok '{Name}' tidak mencukupi. Tersisa: {StockQuantity}, diminta: {quantity}.");

        StockQuantity -= quantity;
        return new StockMovement(Id, StockMovementType.PenguranganPesanan, -quantity, StockQuantity, recordedBy, note);
    }

    public StockMovement RestoreStock(int quantity, string recordedBy, string? note = null)
    {
        if (quantity <= 0)
            throw new DomainException("Jumlah pengembalian stok harus lebih dari 0.");

        StockQuantity += quantity;
        return new StockMovement(Id, StockMovementType.PengembalianBatal, quantity, StockQuantity, recordedBy, note);
    }

    public StockMovement SetInitialStock(int quantity, string recordedBy, string? note = null)
    {
        if (quantity < 0)
            throw new DomainException("Stok awal tidak boleh negatif.");

        var delta = quantity - StockQuantity;
        StockQuantity = quantity;
        return new StockMovement(Id, StockMovementType.StokAwal, delta, StockQuantity, recordedBy, note ?? "Pencatatan stok awal");
    }

    public StockMovement CorrectStock(int physicalQuantity, string recordedBy, string reason)
    {
        if (physicalQuantity < 0)
            throw new DomainException("Hasil koreksi stok fisik tidak boleh negatif.");
        if (string.IsNullOrWhiteSpace(reason))
            throw new DomainException("Alasan koreksi stok fisik wajib diisi.");

        var delta = physicalQuantity - StockQuantity;
        StockQuantity = physicalQuantity;
        return new StockMovement(Id, StockMovementType.KoreksiFisik, delta, StockQuantity, recordedBy, reason.Trim());
    }
}
