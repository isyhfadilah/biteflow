using CimolArul.Application.DTOs;
using CimolArul.Domain.Entities;

namespace CimolArul.Application.Mappings;

public static class DomainToDtoExtensions
{
    public static CimolStockDto ToDto(this CimolStock stock) =>
        new(
            stock.Id,
            stock.MaterialName,
            stock.AvailableGrams,
            Math.Round(stock.AvailableGrams / 1000m, 2),
            stock.UpdatedAtUtc);

    public static MenuVariantDto ToDto(this MenuVariant portion, int availableGrams) =>
        new(
            portion.Id,
            portion.Name,
            portion.Description,
            portion.Price.Amount,
            portion.Price.Currency,
            portion.DoughGramsPerPortion,
            portion.DoughGramsPerPortion > 0 ? availableGrams / portion.DoughGramsPerPortion : 0);

    public static StockMovementDto ToDto(this StockMovement movement) =>
        new(
            movement.Id,
            movement.CimolStockId,
            movement.Type.ToString(),
            movement.GramsDelta,
            movement.GramsAfter,
            movement.RecordedBy,
            movement.Note,
            movement.OccurredAtUtc);

    public static OrderItemDto ToDto(this OrderItem item) =>
        new(
            item.MenuVariantId,
            item.VariantName,
            item.Flavors.Flavors,
            item.Flavors.Summary,
            item.UnitPrice.Amount,
            item.DoughGramsPerPortion,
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
            order.TotalDoughGrams,
            order.Items.Select(i => i.ToDto()).ToList());
}
