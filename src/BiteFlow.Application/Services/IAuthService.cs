using BiteFlow.Application.DTOs;

namespace BiteFlow.Application.Services;

public interface IAuthService
{
    Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
}
