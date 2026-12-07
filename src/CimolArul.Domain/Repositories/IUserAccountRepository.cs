using CimolArul.Domain.Entities;

namespace CimolArul.Domain.Repositories;

public interface IUserAccountRepository
{
    Task<UserAccount?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default);
}
