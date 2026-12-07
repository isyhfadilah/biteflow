using CimolArul.Application.DTOs;
using CimolArul.Application.Mappings;
using CimolArul.Domain.Enums;
using CimolArul.Domain.Repositories;

namespace CimolArul.Application.Services;

public class OwnerDashboardService : IOwnerDashboardService
{
    private readonly IOrderRepository _orderRepository;
    private readonly IMenuVariantRepository _menuVariantRepository;

    public OwnerDashboardService(
        IOrderRepository orderRepository,
        IMenuVariantRepository menuVariantRepository)
    {
        _orderRepository = orderRepository;
        _menuVariantRepository = menuVariantRepository;
    }

    public async Task<OwnerDashboardDto> GetTodaySummaryAsync(
        DateOnly? date = null,
        CancellationToken cancellationToken = default)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7)); // WIB (UTC+7)
        var orders = await _orderRepository.GetByDateAsync(targetDate, cancellationToken);
        var variants = await _menuVariantRepository.GetAllAsync(cancellationToken);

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
            InventorySnapshot: variants.Select(v => v.ToDto()).ToList());
    }
}
