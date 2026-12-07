using CimolArul.Application.DTOs;

namespace CimolArul.Application.Services;

public interface IInventoryService
{
    Task<IReadOnlyList<MenuVariantDto>> GetAllVariantsAsync(CancellationToken cancellationToken = default);
    Task<MenuVariantDto?> GetVariantByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<MenuVariantDto> SetInitialStockAsync(int variantId, SetInitialStockRequest request, CancellationToken cancellationToken = default);
    Task<MenuVariantDto> CorrectStockAsync(int variantId, CorrectStockRequest request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<StockMovementDto>> GetRecentMovementsAsync(int limit = 50, CancellationToken cancellationToken = default);
}
