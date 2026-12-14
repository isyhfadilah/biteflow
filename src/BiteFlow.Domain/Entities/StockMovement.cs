using CimolArul.Domain.Common;
using CimolArul.Domain.Enums;

namespace CimolArul.Domain.Entities;

public class StockMovement : Entity
{
    public int CimolStockId { get; private set; }
    public StockMovementType Type { get; private set; }
    public int GramsDelta { get; private set; }
    public int GramsAfter { get; private set; }
    public string RecordedBy { get; private set; } = null!;
    public string? Note { get; private set; }
    public DateTime OccurredAtUtc { get; private set; }

    private StockMovement() { } // For ORM materialization

    public StockMovement(
        int cimolStockId,
        StockMovementType type,
        int gramsDelta,
        int gramsAfter,
        string recordedBy,
        string? note = null)
    {
        CimolStockId = cimolStockId;
        Type = type;
        GramsDelta = gramsDelta;
        GramsAfter = gramsAfter;
        RecordedBy = string.IsNullOrWhiteSpace(recordedBy) ? "system" : recordedBy.Trim();
        Note = note?.Trim();
        OccurredAtUtc = DateTime.UtcNow;
    }
}
