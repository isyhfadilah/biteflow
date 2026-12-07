using CimolArul.Application.DTOs;
using CimolArul.Domain.Entities;

namespace CimolArul.Application.Mappings;

public static class DomainToDtoExtensions
{
    public static MenuVariantDto ToDto(this MenuVariant variant) =>
        new(
            variant.Id,
            variant.Name,
            variant.Description,
            variant.Price.Amount,
            variant.Price.Currency,
            variant.StockQuantity,
            variant.IsAvailable);

    public static StockMovementDto ToDto(this StockMovement movement) =>
        new(
            movement.Id,
            movement.MenuVariantId,
            movement.Type.ToString(),
            movement.QuantityDelta,
            movement.StockAfter,
            movement.RecordedBy,
            movement.Note,
            movement.OccurredAtUtc);

    public static OrderItemDto ToDto(this OrderItem item) =>
        new(
            item.MenuVariantId,
            item.VariantName,
            item.UnitPrice.Amount,
            item.Quantity,
            item.Subtotal.Amount);

    public static OrderDto ToDto(this Order order) =>
        new(
            order.Id,
            order.QueueNumber.Code,
            order.QueueNumber.QueueDate,
            order.CreatedAtUtc,
            order.Status.ToString(),
            order.RecordedBy,
            order.Notes,
            order.TotalAmount.Amount,
            order.TotalAmount.Currency,
            order.Items.Select(i => i.ToDto()).ToList());
}
