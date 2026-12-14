using CimolArul.Domain.Entities;
using CimolArul.Domain.Repositories;
using CimolArul.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CimolArul.Infrastructure.Repositories;

public class StockMovementRepository : IStockMovementRepository
{
    private readonly CimolArulDbContext _dbContext;

    public StockMovementRepository(CimolArulDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<StockMovement>> GetRecentAsync(int limit = 50, CancellationToken cancellationToken = default)
        => await _dbContext.StockMovements
            .AsNoTracking()
            .OrderByDescending(m => m.OccurredAtUtc)
            .Take(limit)
            .ToListAsync(cancellationToken);

    public async Task AddAsync(StockMovement movement, CancellationToken cancellationToken = default)
        => await _dbContext.StockMovements.AddAsync(movement, cancellationToken);

    public async Task AddRangeAsync(IEnumerable<StockMovement> movements, CancellationToken cancellationToken = default)
        => await _dbContext.StockMovements.AddRangeAsync(movements, cancellationToken);
}
