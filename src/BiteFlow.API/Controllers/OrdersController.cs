using CimolArul.Application.DTOs;
using CimolArul.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace CimolArul.API.Controllers;

/// <summary>
/// FR-02 s/d FR-07: Pencatatan Pesanan, Nomor Antrean, Perubahan Status Berurutan, dan Pembatalan.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpGet("queue")]
    public async Task<ActionResult<IReadOnlyList<OrderDto>>> GetQueue(CancellationToken cancellationToken)
    {
        var queue = await _orderService.GetQueueAsync(cancellationToken);
        return Ok(queue);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDto>> GetById(int id, CancellationToken cancellationToken)
    {
        var order = await _orderService.GetByIdAsync(id, cancellationToken);
        return order is null ? NotFound() : Ok(order);
    }

    [HttpPost]
    public async Task<ActionResult<OrderDto>> CreateOrder(
        [FromBody] CreateOrderRequest request,
        CancellationToken cancellationToken)
    {
        var created = await _orderService.CreateOrderAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPost("{id:int}/process")]
    public async Task<ActionResult<OrderDto>> StartProcessing(int id, CancellationToken cancellationToken)
    {
        var updated = await _orderService.StartProcessingAsync(id, cancellationToken);
        return Ok(updated);
    }

    [HttpPost("{id:int}/complete")]
    public async Task<ActionResult<OrderDto>> Complete(int id, CancellationToken cancellationToken)
    {
        var updated = await _orderService.CompleteOrderAsync(id, cancellationToken);
        return Ok(updated);
    }

    [HttpPost("{id:int}/cancel")]
    public async Task<ActionResult<OrderDto>> Cancel(
        int id,
        [FromQuery] string cancelledBy = "karyawan",
        CancellationToken cancellationToken = default)
    {
        var updated = await _orderService.CancelOrderAsync(id, cancelledBy, cancellationToken);
        return Ok(updated);
    }
}
