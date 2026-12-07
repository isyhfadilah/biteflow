namespace CimolArul.Application.DTOs;

public sealed record LoginRequest(string Username, string Password);

public sealed record LoginResponse(
    int UserId,
    string Username,
    string FullName,
    string Role);
