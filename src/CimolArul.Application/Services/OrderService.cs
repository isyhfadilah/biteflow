using CimolArul.Application.DTOs;
using CimolArul.Application.Mappings;
using CimolArul.Domain.Entities;
using CimolArul.Domain.Repositories;
using CimolArul.Domain.Services;
using CimolArul.Domain.ValueObjects;

namespace CimolArul.Application.Services;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepository;
    private readonly IMenuVariantRepository _menuVariantRepository;
    private readonly IStockMovementRepository _stockMovementRepository;
    private readonly OrderDomainService _orderDomainService;
    private readonly IUnitOfWork _unitOfWork;

    public OrderService(
        IOrderRepository orderRepository,
        IMenuVariantRepository menuVariantRepository,
        IStockMovementRepository stockMovementRepository,
        OrderDomainService orderDomainService,
        IUnitOfWork unitOfWork)
    {
        _orderRepository = orderRepository;
        _menuVariantRepository = menuVariantRepository;
        _stockMovementRepository = stockMovementRepository;
        _orderDomainService = orderDomainService;
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<OrderDto>> GetQueueAsync(CancellationToken cancellationToken = default)
    {
        var orders = await _orderRepository.GetQueueOrderedAsync(cancellationToken);
        return orders.Select(o => o.ToDto()).ToList();
    }

    public async Task<OrderDto?> GetByIdAsync(int orderId, CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository.GetByIdAsync(orderId, cancellationToken);
        return order?.ToDto();
    }

    public async Task<OrderDto> CreateOrderAsync(CreateOrderRequest request, CancellationToken cancellationToken = default)
    {
        var variantIds = request.Items.Select(i => i.MenuVariantId).Distinct().ToList();
        var variants = await _menuVariantRepository.GetByIdsAsync(variantIds, cancellationToken);
        var variantsById = variants.ToDictionary(v => v.Id);

        var requestedItems = new List<(MenuVariant Variant, int Quantity)>();
        foreach (var item in request.Items)
        {
            if (!variantsById.TryGetValue(item.MenuVariantId, out var variant))
                throw new KeyNotFoundException($"Varian menu dengan Id {item.MenuVariantId} tidak ditemukan.");

            requestedItems.Add((variant, item.Quantity));
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7)); // WIB (UTC+7)
        var nextSequence = await _orderRepository.GetNextQueueSequenceAsync(today, cancellationToken);
        var queueNumber = new QueueNumber(today, nextSequence);

        var (order, movements) = _orderDomainService.CreateOrderWithStockDeduction(
            queueNumber,
            request.RecordedBy,
            request.Notes,
            requestedItems);

        foreach (var variant in variants)
            _menuVariantRepository.Update(variant);

        await _orderRepository.AddAsync(order, cancellationToken);
        await _stockMovementRepository.AddRangeAsync(movements, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    public async Task<OrderDto> StartProcessingAsync(int orderId, CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository.GetByIdAsync(orderId, cancellationToken)
            ?? throw new KeyNotFoundException($"Pesanan dengan Id {orderId} tidak ditemukan.");

        order.StartProcessing();
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    public async Task<OrderDto> CompleteOrderAsync(int orderId, CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository.GetByIdAsync(orderId, cancellationToken)
            ?? throw new KeyNotFoundException($"Pesanan dengan Id {orderId} tidak ditemukan.");

        order.Complete();
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    public async Task<OrderDto> CancelOrderAsync(int orderId, string cancelledBy, CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository.GetByIdAsync(orderId, cancellationToken)
            ?? throw new KeyNotFoundException($"Pesanan dengan Id {orderId} tidak ditemukan.");

        var variantIds = order.Items.Select(i => i.MenuVariantId).Distinct().ToList();
        var variants = await _menuVariantRepository.GetByIdsAsync(variantIds, cancellationToken);
        var variantsById = variants.ToDictionary(v => v.Id);

        var movements = _orderDomainService.CancelOrderAndRestoreStock(order, variantsById, cancelledBy);

        foreach (var variant in variants)
            _menuVariantRepository.Update(variant);

        await _stockMovementRepository.AddRangeAsync(movements, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }
}
