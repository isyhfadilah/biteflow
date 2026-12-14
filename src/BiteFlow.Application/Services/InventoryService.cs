using CimolArul.Application.DTOs;
using CimolArul.Application.Mappings;
using CimolArul.Domain.Repositories;
using CimolArul.Domain.ValueObjects;

namespace CimolArul.Application.Services;

public class InventoryService : IInventoryService
{
    private readonly ICimolStockRepository _stockRepository;
    private readonly IMenuVariantRepository _portionRepository;
    private readonly IStockMovementRepository _movementRepository;
    private readonly IUnitOfWork _unitOfWork;

    public InventoryService(
        ICimolStockRepository stockRepository,
        IMenuVariantRepository portionRepository,
        IStockMovementRepository movementRepository,
        IUnitOfWork unitOfWork)
    {
        _stockRepository = stockRepository;
        _portionRepository = portionRepository;
        _movementRepository = movementRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<InventoryOverviewDto> GetOverviewAsync(CancellationToken cancellationToken = default)
    {
        var stock = await _stockRepository.GetMainStockAsync(cancellationToken)
            ?? throw new KeyNotFoundException("Data stok bahan cimol belum tersedia.");
        var portions = await _portionRepository.GetAllAsync(cancellationToken);

        return new InventoryOverviewDto(
            stock.ToDto(),
            portions.Select(p => p.ToDto(stock.AvailableGrams)).ToList(),
            FlavorMix.AllowedFlavors);
    }

    public async Task<CimolStockDto> SetInitialStockAsync(
        SetInitialStockRequest request,
        CancellationToken cancellationToken = default)
    {
        var stock = await _stockRepository.GetMainStockAsync(cancellationToken)
            ?? throw new KeyNotFoundException("Data stok bahan cimol belum tersedia.");

        var movement = stock.SetInitialStock(request.Grams, request.RecordedBy, request.Note);

        _stockRepository.Update(stock);
        await _movementRepository.AddAsync(movement, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return stock.ToDto();
    }

    public async Task<CimolStockDto> CorrectStockAsync(
        CorrectStockRequest request,
        CancellationToken cancellationToken = default)
    {
        var stock = await _stockRepository.GetMainStockAsync(cancellationToken)
            ?? throw new KeyNotFoundException("Data stok bahan cimol belum tersedia.");

        var movement = stock.CorrectStock(request.PhysicalGrams, request.RecordedBy, request.Reason);

        _stockRepository.Update(stock);
        await _movementRepository.AddAsync(movement, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return stock.ToDto();
    }

    public async Task<IReadOnlyList<StockMovementDto>> GetRecentMovementsAsync(
        int limit = 50,
        CancellationToken cancellationToken = default)
    {
        var movements = await _movementRepository.GetRecentAsync(limit, cancellationToken);
        return movements.Select(m => m.ToDto()).ToList();
    }
}
