using BiteFlow.Domain.Entities;
using BiteFlow.Domain.Repositories;
using BiteFlow.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BiteFlow.Infrastructure.Repositories;

public class UserAccountRepository : IUserAccountRepository
{
    private readonly BiteFlowDbContext _dbContext;

    public UserAccountRepository(BiteFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<UserAccount?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default)
        => await _dbContext.UserAccounts
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Username == username, cancellationToken);
}
