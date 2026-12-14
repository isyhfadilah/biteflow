using CimolArul.Application.DTOs;
using CimolArul.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace CimolArul.API.Controllers;

/// <summary>
/// FR-08: Persediaan bahan adonan cimol keseluruhan, daftar ukuran porsi, daftar rasa bumbu, & riwayat stok.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class InventoryController : ControllerBase
{
    private readonly IInventoryService _inventoryService;

    public InventoryController(IInventoryService inventoryService)
    {
        _inventoryService = inventoryService;
    }

    [HttpGet]
    public async Task<ActionResult<InventoryOverviewDto>> GetOverview(CancellationToken cancellationToken)
    {
        var overview = await _inventoryService.GetOverviewAsync(cancellationToken);
        return Ok(overview);
    }

    [HttpPost("initial-stock")]
    public async Task<ActionResult<CimolStockDto>> SetInitialStock(
        [FromBody] SetInitialStockRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _inventoryService.SetInitialStockAsync(request, cancellationToken);
        return Ok(updated);
    }

    [HttpPost("correct-stock")]
    public async Task<ActionResult<CimolStockDto>> CorrectStock(
        [FromBody] CorrectStockRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _inventoryService.CorrectStockAsync(request, cancellationToken);
        return Ok(updated);
    }

    [HttpGet("movements")]
    public async Task<ActionResult<IReadOnlyList<StockMovementDto>>> GetRecentMovements(
        [FromQuery] int limit = 50,
        CancellationToken cancellationToken = default)
    {
        var movements = await _inventoryService.GetRecentMovementsAsync(limit, cancellationToken);
        return Ok(movements);
    }
}
