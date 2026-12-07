using CimolArul.Domain.Entities;
using CimolArul.Domain.Repositories;
using CimolArul.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CimolArul.Infrastructure.Repositories;

public class MenuVariantRepository : IMenuVariantRepository
{
    private readonly CimolArulDbContext _dbContext;

    public MenuVariantRepository(CimolArulDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<MenuVariant?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        => await _dbContext.MenuVariants.FirstOrDefaultAsync(v => v.Id == id, cancellationToken);

    public async Task<IReadOnlyList<MenuVariant>> GetAllAsync(CancellationToken cancellationToken = default)
        => await _dbContext.MenuVariants
            .AsNoTracking()
            .OrderBy(v => v.Id)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<MenuVariant>> GetByIdsAsync(IEnumerable<int> ids, CancellationToken cancellationToken = default)
    {
        var idList = ids.Distinct().ToList();
        return await _dbContext.MenuVariants
            .Where(v => idList.Contains(v.Id))
            .ToListAsync(cancellationToken);
    }

    public void Update(MenuVariant variant)
        => _dbContext.MenuVariants.Update(variant);
}
