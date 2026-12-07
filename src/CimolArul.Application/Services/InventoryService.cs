using CimolArul.Application.DTOs;
using CimolArul.Application.Mappings;
using CimolArul.Domain.Repositories;

namespace CimolArul.Application.Services;

public class InventoryService : IInventoryService
{
    private readonly IMenuVariantRepository _menuVariantRepository;
    private readonly IStockMovementRepository _stockMovementRepository;
    private readonly IUnitOfWork _unitOfWork;

    public InventoryService(
        IMenuVariantRepository menuVariantRepository,
        IStockMovementRepository stockMovementRepository,
        IUnitOfWork unitOfWork)
    {
        _menuVariantRepository = menuVariantRepository;
        _stockMovementRepository = stockMovementRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<MenuVariantDto>> GetAllVariantsAsync(CancellationToken cancellationToken = default)
    {
        var variants = await _menuVariantRepository.GetAllAsync(cancellationToken);
        return variants.Select(v => v.ToDto()).ToList();
    }

    public async Task<MenuVariantDto?> GetVariantByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var variant = await _menuVariantRepository.GetByIdAsync(id, cancellationToken);
        return variant?.ToDto();
    }

    public async Task<MenuVariantDto> SetInitialStockAsync(
        int variantId,
        SetInitialStockRequest request,
        CancellationToken cancellationToken = default)
    {
        var variant = await _menuVariantRepository.GetByIdAsync(variantId, cancellationToken)
            ?? throw new KeyNotFoundException($"Varian menu dengan Id {variantId} tidak ditemukan.");

        var movement = variant.SetInitialStock(request.Quantity, request.RecordedBy, request.Note);

        _menuVariantRepository.Update(variant);
        await _stockMovementRepository.AddAsync(movement, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return variant.ToDto();
    }

    public async Task<MenuVariantDto> CorrectStockAsync(
        int variantId,
        CorrectStockRequest request,
        CancellationToken cancellationToken = default)
    {
        var variant = await _menuVariantRepository.GetByIdAsync(variantId, cancellationToken)
            ?? throw new KeyNotFoundException($"Varian menu dengan Id {variantId} tidak ditemukan.");

        var movement = variant.CorrectStock(request.PhysicalQuantity, request.RecordedBy, request.Reason);

        _menuVariantRepository.Update(variant);
        await _stockMovementRepository.AddAsync(movement, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return variant.ToDto();
    }

    public async Task<IReadOnlyList<StockMovementDto>> GetRecentMovementsAsync(
        int limit = 50,
        CancellationToken cancellationToken = default)
    {
        var movements = await _stockMovementRepository.GetRecentAsync(limit, cancellationToken);
        return movements.Select(m => m.ToDto()).ToList();
    }
}
