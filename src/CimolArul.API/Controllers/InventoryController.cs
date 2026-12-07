using CimolArul.Application.DTOs;
using CimolArul.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace CimolArul.API.Controllers;

/// <summary>
/// FR-08: Melihat persediaan per varian, mencatat stok awal, koreksi stok fisik, dan riwayat pergerakan stok.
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
    public async Task<ActionResult<IReadOnlyList<MenuVariantDto>>> GetAll(CancellationToken cancellationToken)
    {
        var variants = await _inventoryService.GetAllVariantsAsync(cancellationToken);
        return Ok(variants);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MenuVariantDto>> GetById(int id, CancellationToken cancellationToken)
    {
        var variant = await _inventoryService.GetVariantByIdAsync(id, cancellationToken);
        return variant is null ? NotFound() : Ok(variant);
    }

    [HttpPost("{id:int}/initial-stock")]
    public async Task<ActionResult<MenuVariantDto>> SetInitialStock(
        int id,
        [FromBody] SetInitialStockRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _inventoryService.SetInitialStockAsync(id, request, cancellationToken);
        return Ok(updated);
    }

    [HttpPost("{id:int}/correct-stock")]
    public async Task<ActionResult<MenuVariantDto>> CorrectStock(
        int id,
        [FromBody] CorrectStockRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _inventoryService.CorrectStockAsync(id, request, cancellationToken);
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
