using CimolArul.Domain.Entities;

namespace CimolArul.Domain.Repositories;

public interface ICimolStockRepository
{
    Task<CimolStock?> GetMainStockAsync(CancellationToken cancellationToken = default);
    void Update(CimolStock stock);
}
