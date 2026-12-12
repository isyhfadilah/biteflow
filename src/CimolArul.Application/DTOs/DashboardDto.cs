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

public sealed record SalesReportDto(
    DateOnly From,
    DateOnly To,
    int CompletedOrders,
    int CancelledOrders,
    int ActiveOrders,
    decimal TotalCompletedSales,
    decimal AverageCompletedOrder,
    string Currency,
    IReadOnlyList<DailySalesDto> DailySales);

public sealed record DailySalesDto(
    DateOnly Date,
    int CompletedOrders,
    int CancelledOrders,
    decimal Sales);
