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
    private readonly IMenuVariantRepository _portionRepository;
    private readonly ICimolStockRepository _stockRepository;
    private readonly IStockMovementRepository _stockMovementRepository;
    private readonly OrderDomainService _orderDomainService;
    private readonly IUnitOfWork _unitOfWork;

    public OrderService(
        IOrderRepository orderRepository,
        IMenuVariantRepository portionRepository,
        ICimolStockRepository stockRepository,
        IStockMovementRepository stockMovementRepository,
        OrderDomainService orderDomainService,
        IUnitOfWork unitOfWork)
    {
        _orderRepository = orderRepository;
        _portionRepository = portionRepository;
        _stockRepository = stockRepository;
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
        var stock = await _stockRepository.GetMainStockAsync(cancellationToken)
            ?? throw new KeyNotFoundException("Data stok bahan cimol belum tersedia.");

        var portionIds = request.Items.Select(i => i.MenuVariantId).Distinct().ToList();
        var portions = await _portionRepository.GetByIdsAsync(portionIds, cancellationToken);
        var portionsById = portions.ToDictionary(p => p.Id);

        var requestedItems = new List<(MenuVariant Portion, FlavorMix Flavors, int Quantity)>();
        foreach (var item in request.Items)
        {
            if (!portionsById.TryGetValue(item.MenuVariantId, out var portion))
                throw new KeyNotFoundException($"Ukuran porsi dengan Id {item.MenuVariantId} tidak ditemukan.");

            var flavorMix = new FlavorMix(item.Flavors);
            requestedItems.Add((portion, flavorMix, item.Quantity));
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7)); // WIB (UTC+7)
        var nextSequence = await _orderRepository.GetNextQueueSequenceAsync(today, cancellationToken);
        var queueNumber = new QueueNumber(today, nextSequence);

        var (order, movement) = _orderDomainService.CreateOrderWithStockDeduction(
            queueNumber,
            request.RecordedBy,
            request.Notes,
            stock,
            requestedItems);

        _stockRepository.Update(stock);
        await _orderRepository.AddAsync(order, cancellationToken);
        await _stockMovementRepository.AddAsync(movement, cancellationToken);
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

        var stock = await _stockRepository.GetMainStockAsync(cancellationToken)
            ?? throw new KeyNotFoundException("Data stok bahan cimol belum tersedia.");

        var movement = _orderDomainService.CancelOrderAndRestoreStock(order, stock, cancelledBy);

        _stockRepository.Update(stock);
        await _stockMovementRepository.AddAsync(movement, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }
}
