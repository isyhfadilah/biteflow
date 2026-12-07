using CimolArul.Application.DTOs;
using CimolArul.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace CimolArul.API.Controllers;

/// <summary>
/// FR-09: Dashboard Owner (ringkasan pesanan hari ini, daftar pesanan, total nilai pesanan, dan informasi stok).
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IOwnerDashboardService _dashboardService;

    public DashboardController(IOwnerDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("today")]
    public async Task<ActionResult<OwnerDashboardDto>> GetTodaySummary(
        [FromQuery] DateOnly? date = null,
        CancellationToken cancellationToken = default)
    {
        var summary = await _dashboardService.GetTodaySummaryAsync(date, cancellationToken);
        return Ok(summary);
    }
}
