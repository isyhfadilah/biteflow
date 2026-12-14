using BiteFlow.Domain.Entities;
using BiteFlow.Domain.Repositories;
using BiteFlow.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BiteFlow.Infrastructure.Repositories;

public class CimolStockRepository : ICimolStockRepository
{
    private readonly BiteFlowDbContext _dbContext;

    public CimolStockRepository(BiteFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<CimolStock?> GetMainStockAsync(CancellationToken cancellationToken = default)
        => await _dbContext.CimolStocks.OrderBy(s => s.Id).FirstOrDefaultAsync(cancellationToken);

    public void Update(CimolStock stock)
        => _dbContext.CimolStocks.Update(stock);
}
