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
    IReadOnlyList<OrderItemDto> Items);

public sealed record OrderItemDto(
    int MenuVariantId,
    string VariantName,
    decimal UnitPrice,
    int Quantity,
    decimal Subtotal);

public sealed record CreateOrderRequest(
    string RecordedBy,
    string? Notes,
    IReadOnlyList<OrderItemRequest> Items);

public sealed record OrderItemRequest(
    int MenuVariantId,
    int Quantity);
