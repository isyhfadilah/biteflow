using BiteFlow.Domain.Entities;

namespace BiteFlow.Domain.Repositories;

public interface IUserAccountRepository
{
    Task<UserAccount?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default);
}
