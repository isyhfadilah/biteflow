using CimolArul.Domain.Common;
using CimolArul.Domain.ValueObjects;

namespace CimolArul.Domain.Entities;

public class OrderItem : Entity
{
    public int OrderId { get; private set; }
    public int MenuVariantId { get; private set; }
    public string VariantName { get; private set; } = null!;
    public FlavorMix Flavors { get; private set; } = null!;
    public Money UnitPrice { get; private set; } = null!;
    public int DoughGramsPerPortion { get; private set; }
    public int Quantity { get; private set; }

    public Money Subtotal => UnitPrice.Multiply(Quantity);
    public int TotalDoughGrams => DoughGramsPerPortion * Quantity;

    private OrderItem() { } // For ORM materialization

    internal OrderItem(
        int menuVariantId,
        string variantName,
        FlavorMix flavors,
        Money unitPrice,
        int doughGramsPerPortion,
        int quantity)
    {
        if (quantity <= 0)
            throw new DomainException("Jumlah item harus berupa bilangan bulat lebih dari 0 (BR-01).");

        MenuVariantId = menuVariantId;
        VariantName = variantName;
        Flavors = flavors ?? throw new DomainException("Pilihan rasa bumbu wajib diisi.");
        UnitPrice = unitPrice;
        DoughGramsPerPortion = doughGramsPerPortion;
        Quantity = quantity;
    }

    internal void IncreaseQuantity(int quantity)
    {
        if (quantity <= 0)
            throw new DomainException("Penambahan jumlah item harus lebih dari 0 (BR-01).");

        Quantity += quantity;
    }
}
