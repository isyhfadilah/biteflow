using CimolArul.Application.DTOs;

namespace CimolArul.Application.Services;

public interface IOwnerDashboardService
{
    Task<OwnerDashboardDto> GetTodaySummaryAsync(DateOnly? date = null, CancellationToken cancellationToken = default);
}
