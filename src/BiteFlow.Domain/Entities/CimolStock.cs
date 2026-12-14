using CimolArul.Domain.Common;
using CimolArul.Domain.Enums;

namespace CimolArul.Domain.Entities;

/// <summary>
/// Aggregate Root Persediaan: Stok bahan/adonan cimol secara keseluruhan (dalam gram).
/// BR-04 & BR-05: Stok dicek sebelum pesanan disimpan, dikurangi setelah disimpan, dan tidak boleh negatif.
/// </summary>
public class CimolStock : AggregateRoot
{
    public string MaterialName { get; private set; } = null!;
    public int AvailableGrams { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }

    private CimolStock() { } // For ORM materialization

    public CimolStock(string materialName, int initialGrams)
    {
        if (string.IsNullOrWhiteSpace(materialName))
            throw new DomainException("Nama bahan wajib diisi.");
        if (initialGrams < 0)
            throw new DomainException("Stok bahan awal tidak boleh negatif (BR-05).");

        MaterialName = materialName.Trim();
        AvailableGrams = initialGrams;
        UpdatedAtUtc = DateTime.UtcNow;
    }

    public StockMovement ReduceGrams(int grams, string recordedBy, string? note = null)
    {
        if (grams <= 0)
            throw new DomainException("Jumlah pengurangan bahan harus lebih dari 0 gram.");
        if (grams > AvailableGrams)
            throw new DomainException($"Stok bahan cimol tidak mencukupi (BR-04). Tersisa: {AvailableGrams:N0} g, dibutuhkan: {grams:N0} g.");

        AvailableGrams -= grams;
        UpdatedAtUtc = DateTime.UtcNow;
        return new StockMovement(Id, StockMovementType.PenguranganPesanan, -grams, AvailableGrams, recordedBy, note);
    }

    public StockMovement RestoreGrams(int grams, string recordedBy, string? note = null)
    {
        if (grams <= 0)
            throw new DomainException("Jumlah pengembalian bahan harus lebih dari 0 gram.");

        AvailableGrams += grams;
        UpdatedAtUtc = DateTime.UtcNow;
        return new StockMovement(Id, StockMovementType.PengembalianBatal, grams, AvailableGrams, recordedBy, note);
    }

    public StockMovement SetInitialStock(int grams, string recordedBy, string? note = null)
    {
        if (grams < 0)
            throw new DomainException("Stok awal bahan tidak boleh negatif (BR-05).");

        var delta = grams - AvailableGrams;
        AvailableGrams = grams;
        UpdatedAtUtc = DateTime.UtcNow;
        return new StockMovement(Id, StockMovementType.StokAwal, delta, AvailableGrams, recordedBy, note ?? "Pencatatan stok awal adonan");
    }

    public StockMovement CorrectStock(int physicalGrams, string recordedBy, string reason)
    {
        if (physicalGrams < 0)
            throw new DomainException("Hasil koreksi stok fisik tidak boleh negatif (BR-05).");
        if (string.IsNullOrWhiteSpace(reason))
            throw new DomainException("Alasan koreksi stok fisik wajib diisi.");

        var delta = physicalGrams - AvailableGrams;
        AvailableGrams = physicalGrams;
        UpdatedAtUtc = DateTime.UtcNow;
        return new StockMovement(Id, StockMovementType.KoreksiFisik, delta, AvailableGrams, recordedBy, reason.Trim());
    }
}
