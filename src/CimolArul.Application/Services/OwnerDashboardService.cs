using CimolArul.Application.DTOs;
using CimolArul.Application.Mappings;
using CimolArul.Domain.Enums;
using CimolArul.Domain.Repositories;

namespace CimolArul.Application.Services;

public class OwnerDashboardService : IOwnerDashboardService
{
    private readonly IOrderRepository _orderRepository;
    private readonly ICimolStockRepository _stockRepository;
    private readonly IMenuVariantRepository _portionRepository;

    public OwnerDashboardService(
        IOrderRepository orderRepository,
        ICimolStockRepository stockRepository,
        IMenuVariantRepository portionRepository)
    {
        _orderRepository = orderRepository;
        _stockRepository = stockRepository;
        _portionRepository = portionRepository;
    }

    public async Task<OwnerDashboardDto> GetTodaySummaryAsync(
        DateOnly? date = null,
        CancellationToken cancellationToken = default)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7));
        var orders = await _orderRepository.GetByDateAsync(targetDate, cancellationToken);
        var stock = await _stockRepository.GetMainStockAsync(cancellationToken)
            ?? throw new KeyNotFoundException("Data stok bahan cimol belum tersedia.");
        var portions = await _portionRepository.GetAllAsync(cancellationToken);

        var activeOrders = orders.Where(o => o.Status != OrderStatus.Dibatalkan).ToList();
        var totalValue = activeOrders.Sum(o => o.TotalAmount.Amount);

        var summary = new OrderStatusSummaryDto(
            Menunggu: orders.Count(o => o.Status == OrderStatus.Menunggu),
            Diproses: orders.Count(o => o.Status == OrderStatus.Diproses),
            Selesai: orders.Count(o => o.Status == OrderStatus.Selesai),
            Dibatalkan: orders.Count(o => o.Status == OrderStatus.Dibatalkan));

        return new OwnerDashboardDto(
            Date: targetDate,
            TotalOrdersToday: orders.Count,
            TotalOrderValueToday: totalValue,
            Currency: "IDR",
            StatusSummary: summary,
            TodayOrders: orders.Select(o => o.ToDto()).ToList(),
            MainStock: stock.ToDto(),
            Portions: portions.Select(p => p.ToDto(stock.AvailableGrams)).ToList());
    }
}
