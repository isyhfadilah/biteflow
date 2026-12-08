using CimolArul.Domain.Common;

namespace CimolArul.Domain.ValueObjects;

/// <summary>
/// Value Object untuk pilihan bumbu cimol (bisa tunggal atau mix dari: Asin, Pedas, Keju, Balado, Bawang).
/// </summary>
public sealed class FlavorMix : ValueObject
{
    public static readonly IReadOnlyList<string> AllowedFlavors =
        ["Asin", "Pedas", "Keju", "Balado", "Bawang"];

    public string Summary { get; private set; } = null!;

    public IReadOnlyList<string> Flavors =>
        string.IsNullOrWhiteSpace(Summary)
            ? []
            : Summary.Split(", ", StringSplitOptions.RemoveEmptyEntries);

    private FlavorMix() { } // For ORM materialization

    public FlavorMix(IEnumerable<string> selectedFlavors)
    {
        if (selectedFlavors is null)
            throw new DomainException("Pilih minimal 1 rasa bumbu cimol.");

        var normalized = selectedFlavors
            .Where(f => !string.IsNullOrWhiteSpace(f))
            .Select(f => f.Trim())
            .Select(f => AllowedFlavors.FirstOrDefault(a => a.Equals(f, StringComparison.OrdinalIgnoreCase))
                ?? throw new DomainException($"Rasa '{f}' tidak tersedia. Pilihan: {string.Join(", ", AllowedFlavors)}."))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(f => AllowedFlavors.ToList().IndexOf(f))
            .ToList();

        if (normalized.Count == 0)
            throw new DomainException("Pilih minimal 1 rasa bumbu cimol (Asin, Pedas, Keju, Balado, atau Bawang).");

        Summary = string.Join(", ", normalized);
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Summary;
    }

    public override string ToString() => Summary;
}
