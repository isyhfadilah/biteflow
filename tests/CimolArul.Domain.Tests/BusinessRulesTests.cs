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
    private static readonly DateOnly SampleDate = new(2026, 12, 8);

    private static MenuVariant CreatePortion(int id, string name, decimal price, int doughGrams)
    {
        var portion = new MenuVariant(name, new Money(price), doughGrams);
        typeof(Entity).GetProperty(nameof(Entity.Id))!.SetValue(portion, id);
        return portion;
    }

    private static CimolStock CreateStock(int initialGrams)
    {
        var stock = new CimolStock("Adonan Cimol Siap Goreng", initialGrams);
        typeof(Entity).GetProperty(nameof(Entity.Id))!.SetValue(stock, 1);
        return stock;
    }

    [Fact]
    public void BR01_OrderWithoutItems_ShouldThrowDomainException()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var stock = CreateStock(15000);

        Assert.Throws<DomainException>(() =>
            _orderDomainService.CreateOrderWithStockDeduction(queue, "karyawan", null, stock, []));
    }

    [Fact]
    public void BR01_ItemQuantityZeroOrNegative_ShouldThrowDomainException()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var stock = CreateStock(15000);
        var kecil = CreatePortion(1, "Cimol Kecil", 5000m, 100);
        var flavors = new FlavorMix(["Asin"]);

        Assert.Throws<DomainException>(() =>
            _orderDomainService.CreateOrderWithStockDeduction(
                queue, "karyawan", null, stock, [new OrderLineSpec(kecil, null, flavors, 0)]));
    }

    [Fact]
    public void FlavorMix_EmptyOrUnknownFlavor_ShouldThrowDomainException()
    {
        Assert.Throws<DomainException>(() => new FlavorMix([]));
        Assert.Throws<DomainException>(() => new FlavorMix(["Coklat"]));
    }

    [Fact]
    public void BR02_BR05_BR06_MultiFlavorMixOrder_ShouldCalculateTotal_DeductDoughStock_AndAssignQueueNumber()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var stock = CreateStock(15000);
        var kecil = CreatePortion(1, "Cimol Kecil", 5000m, 100);
        var sedang = CreatePortion(2, "Cimol Sedang", 10000m, 200);

        var (order, movement) = _orderDomainService.CreateOrderWithStockDeduction(
            queue,
            "karyawan",
            "Bawang banyak",
            stock,
            [
                new OrderLineSpec(sedang, null, new FlavorMix(["Pedas", "Bawang"]), 2), // 20.000, 400g
                new OrderLineSpec(kecil, null, new FlavorMix(["Keju", "Balado"]), 1)    //  5.000, 100g
            ]);

        Assert.Equal("A-001", order.QueueNumber.Code);
        Assert.Equal(new Money(25000m), order.TotalAmount);
        Assert.Equal(500, order.TotalDoughGrams);
        Assert.Equal(14500, stock.AvailableGrams);
        Assert.Equal(-500, movement.GramsDelta);
        Assert.Equal(OrderStatus.Menunggu, order.Status);
    }

    [Fact]
    public void CustomPriceOrder_ShouldCalculateProportionalDoughGrams_AndDeductStock()
    {
        var queue = new QueueNumber(SampleDate, 2);
        var stock = CreateStock(10000);

        var (order, movement) = _orderDomainService.CreateOrderWithStockDeduction(
            queue,
            "karyawan",
            "Beli 7 ribu",
            stock,
            [new OrderLineSpec(null, new Money(7000m), new FlavorMix(["Pedas", "Bawang"]), 1)]);

        Assert.Equal(new Money(7000m), order.TotalAmount);
        Assert.Equal(140, order.TotalDoughGrams); // 7000 / 50 = 140g
        Assert.Equal(9860, stock.AvailableGrams);
        Assert.Equal(-140, movement.GramsDelta);
    }

    [Fact]
    public void BR04_InsufficientDoughStock_ShouldRejectOrderWithoutReducingStock()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var stock = CreateStock(300);
        var sedang = CreatePortion(2, "Cimol Sedang", 10000m, 200);

        Assert.Throws<DomainException>(() =>
            _orderDomainService.CreateOrderWithStockDeduction(
                queue,
                "karyawan",
                null,
                stock,
                [new OrderLineSpec(sedang, null, new FlavorMix(["Pedas"]), 2)]));

        Assert.Equal(300, stock.AvailableGrams);
    }

    [Fact]
    public void BR07_StatusTransitions_MustFollowMenungguDiprosesSelesai()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var stock = CreateStock(5000);
        var kecil = CreatePortion(1, "Cimol Kecil", 5000m, 100);
        var (order, _) = _orderDomainService.CreateOrderWithStockDeduction(
            queue, "karyawan", null, stock, [new OrderLineSpec(kecil, null, new FlavorMix(["Asin"]), 1)]);

        Assert.Throws<DomainException>(() => order.Complete());

        order.StartProcessing();
        Assert.Equal(OrderStatus.Diproses, order.Status);

        order.Complete();
        Assert.Equal(OrderStatus.Selesai, order.Status);
    }

    [Fact]
    public void BR08_CancelMenungguOrder_ShouldRestoreDoughStockExactlyOnce()
    {
        var queue = new QueueNumber(SampleDate, 1);
        var stock = CreateStock(1000);
        var sedang = CreatePortion(2, "Cimol Sedang", 10000m, 200);
        var (order, _) = _orderDomainService.CreateOrderWithStockDeduction(
            queue, "karyawan", null, stock, [new OrderLineSpec(sedang, null, new FlavorMix(["Balado", "Pedas"]), 2)]);

        Assert.Equal(600, stock.AvailableGrams);

        var movement = _orderDomainService.CancelOrderAndRestoreStock(order, stock, "karyawan");

        Assert.Equal(OrderStatus.Dibatalkan, order.Status);
        Assert.Equal(1000, stock.AvailableGrams);
        Assert.True(order.IsStockRestored);
        Assert.Equal(400, movement.GramsDelta);

        Assert.Throws<DomainException>(() =>
            _orderDomainService.CancelOrderAndRestoreStock(order, stock, "karyawan"));
        Assert.Equal(1000, stock.AvailableGrams);
    }
}
