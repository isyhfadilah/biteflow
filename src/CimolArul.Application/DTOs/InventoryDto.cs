namespace CimolArul.Application.DTOs;

public sealed record CimolStockDto(
    int Id,
    string MaterialName,
    int AvailableGrams,
    decimal AvailableKilograms,
    DateTime UpdatedAtUtc);

public sealed record MenuVariantDto(
    int Id,
    string Name,
    string? Description,
    decimal Price,
    string Currency,
    int DoughGramsPerPortion,
    int EstimatedMaxPortions);

public sealed record InventoryOverviewDto(
    CimolStockDto Stock,
    IReadOnlyList<MenuVariantDto> Portions,
    IReadOnlyList<string> AllowedFlavors);

public sealed record SetInitialStockRequest(
    int Grams,
    string RecordedBy,
    string? Note);

public sealed record CorrectStockRequest(
    int PhysicalGrams,
    string RecordedBy,
    string Reason);

public sealed record StockMovementDto(
    int Id,
    int CimolStockId,
    string Type,
    int GramsDelta,
    int GramsAfter,
    string RecordedBy,
    string? Note,
    DateTime OccurredAtUtc);
