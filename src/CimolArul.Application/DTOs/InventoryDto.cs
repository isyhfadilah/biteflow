namespace CimolArul.Application.DTOs;

public sealed record MenuVariantDto(
    int Id,
    string Name,
    string? Description,
    decimal Price,
    string Currency,
    int StockQuantity,
    bool IsAvailable);

public sealed record SetInitialStockRequest(
    int Quantity,
    string RecordedBy,
    string? Note);

public sealed record CorrectStockRequest(
    int PhysicalQuantity,
    string RecordedBy,
    string Reason);

public sealed record StockMovementDto(
    int Id,
    int MenuVariantId,
    string Type,
    int QuantityDelta,
    int StockAfter,
    string RecordedBy,
    string? Note,
    DateTime OccurredAtUtc);
