using CimolArul.Domain.Entities;

namespace CimolArul.Domain.Repositories;

public interface IMenuVariantRepository
{
    Task<MenuVariant?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<MenuVariant>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<MenuVariant>> GetByIdsAsync(IEnumerable<int> ids, CancellationToken cancellationToken = default);
    void Update(MenuVariant variant);
}
