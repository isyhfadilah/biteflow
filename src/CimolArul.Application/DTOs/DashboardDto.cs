namespace CimolArul.Application.DTOs;

public sealed record OwnerDashboardDto(
    DateOnly Date,
    int TotalOrdersToday,
    decimal TotalOrderValueToday,
    string Currency,
    OrderStatusSummaryDto StatusSummary,
    IReadOnlyList<OrderDto> TodayOrders,
    CimolStockDto MainStock,
    IReadOnlyList<MenuVariantDto> Portions);

public sealed record OrderStatusSummaryDto(
    int Menunggu,
    int Diproses,
    int Selesai,
    int Dibatalkan);
