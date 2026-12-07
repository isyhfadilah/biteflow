using CimolArul.Domain.Common;
using CimolArul.Domain.Enums;

namespace CimolArul.Domain.Entities;

public class StockMovement : Entity
{
    public int MenuVariantId { get; private set; }
    public StockMovementType Type { get; private set; }
    public int QuantityDelta { get; private set; }
    public int StockAfter { get; private set; }
    public string RecordedBy { get; private set; } = null!;
    public string? Note { get; private set; }
    public DateTime OccurredAtUtc { get; private set; }

    private StockMovement() { } // For ORM materialization

    public StockMovement(
        int menuVariantId,
        StockMovementType type,
        int quantityDelta,
        int stockAfter,
        string recordedBy,
        string? note = null)
    {
        MenuVariantId = menuVariantId;
        Type = type;
        QuantityDelta = quantityDelta;
        StockAfter = stockAfter;
        RecordedBy = string.IsNullOrWhiteSpace(recordedBy) ? "system" : recordedBy.Trim();
        Note = note?.Trim();
        OccurredAtUtc = DateTime.UtcNow;
    }
}
