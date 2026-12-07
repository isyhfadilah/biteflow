using System.Security.Cryptography;
using System.Text;
using CimolArul.Application.DTOs;
using CimolArul.Domain.Common;
using CimolArul.Domain.Repositories;

namespace CimolArul.Application.Services;

public class AuthService : IAuthService
{
    private readonly IUserAccountRepository _userAccountRepository;

    public AuthService(IUserAccountRepository userAccountRepository)
    {
        _userAccountRepository = userAccountRepository;
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            throw new DomainException("Username dan password wajib diisi.");

        var user = await _userAccountRepository.GetByUsernameAsync(request.Username.Trim().ToLowerInvariant(), cancellationToken);
        if (user is null || user.PasswordHash != HashPassword(request.Password))
            throw new UnauthorizedAccessException("Username atau password salah.");

        return new LoginResponse(user.Id, user.Username, user.FullName, user.Role.ToString());
    }

    public static string HashPassword(string password)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(password));
        return Convert.ToHexString(bytes);
    }
}
