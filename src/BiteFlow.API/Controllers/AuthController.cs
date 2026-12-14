using BiteFlow.Application.DTOs;
using BiteFlow.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace BiteFlow.API.Controllers;

/// <summary>
/// FR-01: Login untuk Karyawan dan Owner menggunakan akun internal yang sudah disiapkan.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(
        [FromBody] LoginRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _authService.LoginAsync(request, cancellationToken);
        return Ok(result);
    }
}
