using CimolArul.Domain.Entities;
using CimolArul.Domain.Repositories;
using CimolArul.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CimolArul.Infrastructure.Repositories;

public class OrderRepository : IOrderRepository
{
    private readonly CimolArulDbContext _dbContext;

    public OrderRepository(CimolArulDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Order?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        => await _dbContext.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

    /// <summary>
    /// FR-05 & BR-06: Menampilkan pesanan berdasarkan urutan waktu pesanan dibuat (FIFO).
    /// </summary>
    public async Task<IReadOnlyList<Order>> GetQueueOrderedAsync(CancellationToken cancellationToken = default)
        => await _dbContext.Orders
            .Include(o => o.Items)
            .AsNoTracking()
            .OrderBy(o => o.CreatedAtUtc)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Order>> GetByDateAsync(DateOnly date, CancellationToken cancellationToken = default)
        => await _dbContext.Orders
            .Include(o => o.Items)
            .AsNoTracking()
            .Where(o => o.QueueNumber.QueueDate == date)
            .OrderBy(o => o.CreatedAtUtc)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Order>> GetByDateRangeAsync(
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default)
        => await _dbContext.Orders
            .Include(o => o.Items)
            .AsNoTracking()
            .Where(o => o.QueueNumber.QueueDate >= from && o.QueueNumber.QueueDate <= to)
            .OrderBy(o => o.QueueNumber.QueueDate)
            .ThenBy(o => o.CreatedAtUtc)
            .ToListAsync(cancellationToken);

    public async Task<int> GetNextQueueSequenceAsync(DateOnly date, CancellationToken cancellationToken = default)
    {
        var maxSequence = await _dbContext.Orders
            .Where(o => o.QueueNumber.QueueDate == date)
            .Select(o => (int?)o.QueueNumber.Sequence)
            .MaxAsync(cancellationToken);

        return (maxSequence ?? 0) + 1;
    }

    public async Task AddAsync(Order order, CancellationToken cancellationToken = default)
        => await _dbContext.Orders.AddAsync(order, cancellationToken);
}
