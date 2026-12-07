using CimolArul.Domain.Entities;

namespace CimolArul.Domain.Repositories;

public interface IStockMovementRepository
{
    Task<IReadOnlyList<StockMovement>> GetRecentAsync(int limit = 50, CancellationToken cancellationToken = default);
    Task AddAsync(StockMovement movement, CancellationToken cancellationToken = default);
    Task AddRangeAsync(IEnumerable<StockMovement> movements, CancellationToken cancellationToken = default);
}
