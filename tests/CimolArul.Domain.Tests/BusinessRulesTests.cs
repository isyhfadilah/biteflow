using CimolArul.Domain.Common;
using CimolArul.Domain.Entities;
using CimolArul.Domain.Enums;
using CimolArul.Domain.Services;
using CimolArul.Domain.ValueObjects;
using Xunit;

namespace CimolArul.Domain.Tests;

public class BusinessRulesTests
{
    private readonly OrderDomainService _orderDomainService = new();
    private static readonly DateOnly SampleDate = new(2026, 12, 1);

    private static MenuVariant CreateVariant(int id, string name, decimal price, int stock)
    {
        var variant = new MenuVariant(name, new Money(price), stock);
        typeof(Entity).GetProperty(nameof(Entity.Id))!.SetValue(variant, id);
        return variant;
    }

    [Fact]
    public void BR01_OrderWithoutItems_ShouldThrowDomainException()
    {
        var queue = new QueueNumber(SampleDate, 1);

        Assert.Throws<DomainException>(() =>
            _orderDomainService.CreateOrderWithStockDeduction(queue, "karyawan", null, []));
    }

    [Fact]
    public void BR01_ItemQuantityZeroOrNegative_ShouldThrowDomainException()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var original = CreateVariant(1, "Cimol Original", 10000m, 20);

        Assert.Throws<DomainException>(() =>
            _orderDomainService.CreateOrderWithStockDeduction(queue, "karyawan", null, [(original, 0)]));
    }

    [Fact]
    public void BR02_BR05_BR06_MultiVariantOrder_ShouldCalculateTotal_DeductStock_AndAssignQueueNumber()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var original = CreateVariant(1, "Cimol Original", 10000m, 10);
        var bojot = CreateVariant(2, "Cimol Bojot", 12000m, 8);

        var (order, movements) = _orderDomainService.CreateOrderWithStockDeduction(
            queue,
            "karyawan",
            "Pedas sedang",
            [(original, 2), (bojot, 3)]);

        Assert.Equal("A-001", order.QueueNumber.Code);
        Assert.Equal(new Money(56000m), order.TotalAmount);
        Assert.Equal(8, original.StockQuantity);
        Assert.Equal(5, bojot.StockQuantity);
        Assert.Equal(2, movements.Count);
        Assert.Equal(OrderStatus.Menunggu, order.Status);
    }

    [Fact]
    public void BR04_InsufficientStock_ShouldRejectOrderWithoutReducingAnyStock()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var original = CreateVariant(1, "Cimol Original", 10000m, 10);
        var keju = CreateVariant(2, "Cimol Keju", 15000m, 2);

        Assert.Throws<DomainException>(() =>
            _orderDomainService.CreateOrderWithStockDeduction(
                queue,
                "karyawan",
                null,
                [(original, 2), (keju, 5)]));

        // Stok varian pertama tetap utuh karena validasi menolak sebelum pengurangan
        Assert.Equal(10, original.StockQuantity);
        Assert.Equal(2, keju.StockQuantity);
    }

    [Fact]
    public void BR07_StatusTransitions_MustFollowMenungguDiprosesSelesai()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var original = CreateVariant(1, "Cimol Original", 10000m, 10);
        var (order, _) = _orderDomainService.CreateOrderWithStockDeduction(queue, "karyawan", null, [(original, 1)]);

        // Tidak boleh lompat dari Menunggu langsung ke Selesai
        Assert.Throws<DomainException>(() => order.Complete());

        order.StartProcessing();
        Assert.Equal(OrderStatus.Diproses, order.Status);

        order.Complete();
        Assert.Equal(OrderStatus.Selesai, order.Status);
    }

    [Fact]
    public void BR08_CancelMenungguOrder_ShouldRestoreStockExactlyOnce()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var original = CreateVariant(1, "Cimol Original", 10000m, 10);
        var (order, _) = _orderDomainService.CreateOrderWithStockDeduction(queue, "karyawan", null, [(original, 4)]);
        Assert.Equal(6, original.StockQuantity);

        var variants = new Dictionary<int, MenuVariant> { [1] = original };
        var movements = _orderDomainService.CancelOrderAndRestoreStock(order, variants, "karyawan");

        Assert.Equal(OrderStatus.Dibatalkan, order.Status);
        Assert.Equal(10, original.StockQuantity);
        Assert.True(order.IsStockRestored);
        Assert.Single(movements);

        // Pembatalan ulang harus ditolak agar stok tidak dikembalikan dua kali
        Assert.Throws<DomainException>(() =>
            _orderDomainService.CancelOrderAndRestoreStock(order, variants, "karyawan"));
        Assert.Equal(10, original.StockQuantity);
    }

    [Fact]
    public void BR08_CancelDiprosesOrder_ShouldThrowDomainException()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var original = CreateVariant(1, "Cimol Original", 10000m, 10);
        var (order, _) = _orderDomainService.CreateOrderWithStockDeduction(queue, "karyawan", null, [(original, 2)]);
        order.StartProcessing();

        var variants = new Dictionary<int, MenuVariant> { [1] = original };
        Assert.Throws<DomainException>(() =>
            _orderDomainService.CancelOrderAndRestoreStock(order, variants, "karyawan"));
    }
}
