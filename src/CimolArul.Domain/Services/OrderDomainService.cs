using CimolArul.Domain.Common;
using CimolArul.Domain.Entities;
using CimolArul.Domain.ValueObjects;

namespace CimolArul.Domain.Services;

/// <summary>
/// Domain Service untuk koordinasi lintas-Aggregate antara Order (Pemesanan) dan MenuVariant (Persediaan).
/// Menegakkan BR-01, BR-04, BR-05, BR-06, dan BR-08.
/// </summary>
public class OrderDomainService
{
    public (Order Order, IReadOnlyList<StockMovement> StockMovements) CreateOrderWithStockDeduction(
        QueueNumber queueNumber,
        string recordedBy,
        string? notes,
        IReadOnlyList<(MenuVariant Variant, int Quantity)> requestedItems)
    {
        if (requestedItems is null || requestedItems.Count == 0)
            throw new DomainException("Pesanan harus memiliki minimal satu item (BR-01).");

        // Gabungkan jika varian yang sama muncul lebih dari sekali agar validasi stok akurat (BR-04)
        var grouped = requestedItems
            .GroupBy(x => x.Variant.Id)
            .Select(g => (Variant: g.First().Variant, TotalQuantity: g.Sum(x => x.Quantity)))
            .ToList();

        foreach (var (variant, totalQty) in grouped)
        {
            if (totalQty <= 0)
                throw new DomainException("Jumlah setiap item harus berupa bilangan bulat lebih dari 0 (BR-01).");

            if (variant.StockQuantity < totalQty)
                throw new DomainException($"Stok '{variant.Name}' tidak mencukupi (BR-04). Tersisa: {variant.StockQuantity}, diminta: {totalQty}.");
        }

        var order = new Order(queueNumber, recordedBy, notes);
        var movements = new List<StockMovement>();

        foreach (var (variant, totalQty) in grouped)
        {
            order.AddItem(variant, totalQty);
            var movement = variant.ReduceStock(totalQty, recordedBy, $"Pengurangan untuk antrean {queueNumber.Code}");
            movements.Add(movement);
        }

        order.FinalizeCreation();
        return (order, movements);
    }

    public IReadOnlyList<StockMovement> CancelOrderAndRestoreStock(
        Order order,
        IReadOnlyDictionary<int, MenuVariant> variantsById,
        string cancelledBy)
    {
        order.Cancel();

        var movements = new List<StockMovement>();
        foreach (var item in order.Items)
        {
            if (!variantsById.TryGetValue(item.MenuVariantId, out var variant))
                throw new DomainException($"Varian menu dengan Id {item.MenuVariantId} tidak ditemukan untuk pengembalian stok.");

            var movement = variant.RestoreStock(
                item.Quantity,
                cancelledBy,
                $"Pengembalian stok dari pembatalan antrean {order.QueueNumber.Code}");
            movements.Add(movement);
        }

        order.MarkStockRestored();
        return movements;
    }
}
