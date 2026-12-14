using CimolArul.Domain.Common;
using CimolArul.Domain.Entities;
using CimolArul.Domain.ValueObjects;

namespace CimolArul.Domain.Services;

public sealed record OrderLineSpec(
    MenuVariant? Portion,
    Money? CustomPrice,
    FlavorMix Flavors,
    int Quantity);

/// <summary>
/// Domain Service untuk koordinasi lintas-Aggregate antara Order (Pemesanan) dan CimolStock (Stok Bahan Keseluruhan).
/// Menegakkan BR-01, BR-02, BR-04, BR-05, BR-06, dan BR-08.
/// </summary>
public class OrderDomainService
{
    public (Order Order, StockMovement StockMovement) CreateOrderWithStockDeduction(
        QueueNumber queueNumber,
        string recordedBy,
        string? notes,
        CimolStock stock,
        IReadOnlyList<OrderLineSpec> requestedItems)
    {
        if (stock is null)
            throw new DomainException("Data stok bahan cimol belum tersedia.");

        if (requestedItems is null || requestedItems.Count == 0)
            throw new DomainException("Pesanan harus memiliki minimal satu item (BR-01).");

        var order = new Order(queueNumber, recordedBy, notes);

        foreach (var item in requestedItems)
        {
            if (item.Portion is not null)
            {
                order.AddItem(item.Portion, item.Flavors, item.Quantity);
            }
            else if (item.CustomPrice is not null)
            {
                order.AddCustomItem(item.CustomPrice, item.Flavors, item.Quantity);
            }
            else
            {
                throw new DomainException("Setiap item wajib memilih ukuran porsi atau nominal harga custom.");
            }
        }

        // BR-04: Validasi total bahan yang dibutuhkan sebelum stok dikurangi
        if (stock.AvailableGrams < order.TotalDoughGrams)
            throw new DomainException(
                $"Stok bahan cimol tidak mencukupi (BR-04). Tersisa: {stock.AvailableGrams:N0} g, dibutuhkan: {order.TotalDoughGrams:N0} g.");

        var movement = stock.ReduceGrams(
            order.TotalDoughGrams,
            recordedBy,
            $"Pengurangan adonan untuk antrean {queueNumber.Code}");

        order.FinalizeCreation();
        return (order, movement);
    }

    public StockMovement CancelOrderAndRestoreStock(
        Order order,
        CimolStock stock,
        string cancelledBy)
    {
        if (stock is null)
            throw new DomainException("Data stok bahan cimol belum tersedia.");

        order.Cancel();

        var movement = stock.RestoreGrams(
            order.TotalDoughGrams,
            cancelledBy,
            $"Pengembalian adonan dari pembatalan antrean {order.QueueNumber.Code}");

        order.MarkStockRestored();
        return movement;
    }
}
