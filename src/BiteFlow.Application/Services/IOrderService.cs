using BiteFlow.Application.DTOs;

namespace BiteFlow.Application.Services;

public interface IOrderService
{
    Task<IReadOnlyList<OrderDto>> GetQueueAsync(CancellationToken cancellationToken = default);
    Task<OrderDto?> GetByIdAsync(int orderId, CancellationToken cancellationToken = default);
    Task<OrderDto> CreateOrderAsync(CreateOrderRequest request, CancellationToken cancellationToken = default);
    Task<OrderDto> StartProcessingAsync(int orderId, CancellationToken cancellationToken = default);
    Task<OrderDto> CompleteOrderAsync(int orderId, CancellationToken cancellationToken = default);
    Task<OrderDto> CancelOrderAsync(int orderId, string cancelledBy, CancellationToken cancellationToken = default);
}
