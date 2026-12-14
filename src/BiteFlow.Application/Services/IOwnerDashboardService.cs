using BiteFlow.Application.DTOs;

namespace BiteFlow.Application.Services;

public interface IOwnerDashboardService
{
    Task<OwnerDashboardDto> GetTodaySummaryAsync(DateOnly? date = null, CancellationToken cancellationToken = default);
    Task<SalesReportDto> GetSalesReportAsync(DateOnly from, DateOnly to, CancellationToken cancellationToken = default);
}
