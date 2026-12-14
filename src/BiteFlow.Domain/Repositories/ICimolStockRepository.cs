using BiteFlow.Domain.Entities;

namespace BiteFlow.Domain.Repositories;

public interface ICimolStockRepository
{
    Task<CimolStock?> GetMainStockAsync(CancellationToken cancellationToken = default);
    void Update(CimolStock stock);
}
