using CimolArul.Domain.Entities;
using CimolArul.Domain.Repositories;
using CimolArul.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CimolArul.Infrastructure.Repositories;

public class CimolStockRepository : ICimolStockRepository
{
    private readonly CimolArulDbContext _dbContext;

    public CimolStockRepository(CimolArulDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<CimolStock?> GetMainStockAsync(CancellationToken cancellationToken = default)
        => await _dbContext.CimolStocks.OrderBy(s => s.Id).FirstOrDefaultAsync(cancellationToken);

    public void Update(CimolStock stock)
        => _dbContext.CimolStocks.Update(stock);
}
