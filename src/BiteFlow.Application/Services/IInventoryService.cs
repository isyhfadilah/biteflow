using CimolArul.Application.DTOs;

namespace CimolArul.Application.Services;

public interface IInventoryService
{
    Task<InventoryOverviewDto> GetOverviewAsync(CancellationToken cancellationToken = default);
    Task<CimolStockDto> SetInitialStockAsync(SetInitialStockRequest request, CancellationToken cancellationToken = default);
    Task<CimolStockDto> CorrectStockAsync(CorrectStockRequest request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<StockMovementDto>> GetRecentMovementsAsync(int limit = 50, CancellationToken cancellationToken = default);
}
