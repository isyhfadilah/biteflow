namespace CimolArul.Application.DTOs;

public sealed record OrderDto(
    int Id,
    string QueueCode,
    DateOnly QueueDate,
    DateTime CreatedAtUtc,
    string Status,
    string RecordedBy,
    string? Notes,
    decimal TotalAmount,
    string Currency,
    int TotalDoughGrams,
    IReadOnlyList<OrderItemDto> Items);

public sealed record OrderItemDto(
    int MenuVariantId,
    string VariantName,
    IReadOnlyList<string> Flavors,
    string FlavorSummary,
    decimal UnitPrice,
    int DoughGramsPerPortion,
    int Quantity,
    decimal Subtotal);

public sealed record CreateOrderRequest(
    string RecordedBy,
    string? Notes,
    IReadOnlyList<OrderItemRequest> Items);

public sealed record OrderItemRequest(
    int? MenuVariantId,
    decimal? CustomPrice,
    IReadOnlyList<string> Flavors,
    int Quantity);
