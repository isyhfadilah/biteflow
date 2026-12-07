using CimolArul.Domain.Entities;
using CimolArul.Domain.Repositories;
using CimolArul.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CimolArul.Infrastructure.Repositories;

public class UserAccountRepository : IUserAccountRepository
{
    private readonly CimolArulDbContext _dbContext;

    public UserAccountRepository(CimolArulDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<UserAccount?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default)
        => await _dbContext.UserAccounts
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Username == username, cancellationToken);
}
